import { db, USER_TABLES, type UserTableName } from '../db/db';
import type { Photo } from '../models/types';
import { blobToDataUrl, dataUrlToBlob } from './photos';
import { getSettings, updateSettings } from '../utils/settings';
import { isValidISODate, today } from '../utils/dates';
import type { WaterRanges } from '../constants/water';

export const BACKUP_APP = 'ternak-lele';
export const BACKUP_FORMAT = 1;

interface SerializedPhoto extends Omit<Photo, 'blob'> {
  dataUrl: string;
}

export interface BackupFile {
  app: typeof BACKUP_APP;
  format: number;
  schemaVersion: number;
  exportedAt: string;
  settings?: { waterRanges?: WaterRanges };
  data: Partial<Record<UserTableName, unknown[]>> & { photos?: SerializedPhoto[] };
}

const PRIMARY_KEY: Record<UserTableName, string> = {
  profile: 'id',
  ponds: 'id',
  cycles: 'id',
  stock: 'id',
  feedTypes: 'id',
  feedings: 'id',
  water: 'id',
  samplings: 'id',
  mortality: 'id',
  activities: 'id',
  harvests: 'id',
  expenses: 'id',
  incomes: 'id',
  journal: 'id',
  photos: 'id',
  learning: 'articleId',
  favorites: 'articleId',
  calcHistory: 'id',
};

type FieldType = 'string' | 'number' | 'date' | 'array' | 'boolean';

/** Kolom wajib (dan tipenya) agar sebuah baris diterima saat restore. */
const REQUIRED: Partial<Record<UserTableName, Record<string, FieldType>>> = {
  ponds: { id: 'string', name: 'string', type: 'string' },
  cycles: { id: 'string', name: 'string', pondId: 'string', startDate: 'date', seedCount: 'number', status: 'string', statusHistory: 'array' },
  stock: { id: 'string', cycleId: 'string', pondId: 'string', date: 'date', count: 'number', type: 'string' },
  feedTypes: { id: 'string', name: 'string' },
  feedings: { id: 'string', cycleId: 'string', pondId: 'string', date: 'date', amountKg: 'number' },
  water: { id: 'string', pondId: 'string', date: 'date' },
  samplings: { id: 'string', cycleId: 'string', pondId: 'string', date: 'date', sampleCount: 'number', sampleWeightG: 'number' },
  mortality: { id: 'string', cycleId: 'string', pondId: 'string', date: 'date', count: 'number' },
  activities: { id: 'string', title: 'string', date: 'date', doneDates: 'array', notificationBase: 'number' },
  harvests: { id: 'string', cycleId: 'string', pondId: 'string', date: 'date', totalWeightKg: 'number' },
  expenses: { id: 'string', date: 'date', amount: 'number', category: 'string', kind: 'string' },
  incomes: { id: 'string', date: 'date', amount: 'number', category: 'string' },
  journal: { id: 'string', title: 'string', date: 'date', photoIds: 'array' },
  photos: { id: 'string', dataUrl: 'string' },
  calcHistory: { id: 'string', calcId: 'string', createdAt: 'number' },
};

export async function createBackup(): Promise<BackupFile> {
  const data: BackupFile['data'] = {};
  for (const t of USER_TABLES) {
    if (t === 'photos') continue;
    data[t] = await db.table(t).toArray();
  }
  const photos: SerializedPhoto[] = [];
  for (const p of await db.photos.toArray()) {
    try {
      photos.push({ id: p.id, width: p.width, height: p.height, size: p.size, createdAt: p.createdAt, dataUrl: await blobToDataUrl(p.blob) });
    } catch {
      /* lewati foto yang tidak terbaca */
    }
  }
  data.photos = photos;
  return {
    app: BACKUP_APP,
    format: BACKUP_FORMAT,
    schemaVersion: db.verno,
    exportedAt: new Date().toISOString(),
    settings: { waterRanges: getSettings().waterRanges },
    data,
  };
}

export function backupFileName(): string {
  return `ternak-lele-backup-${today()}.json`;
}

export interface BackupSummary {
  exportedAt: string;
  counts: Partial<Record<UserTableName, number>>;
  total: number;
  warnings: string[];
}

export class BackupError extends Error {}

const TABLE_LABEL: Record<UserTableName, string> = {
  profile: 'profil',
  ponds: 'kolam',
  cycles: 'siklus',
  stock: 'perubahan stok',
  feedTypes: 'jenis pakan',
  feedings: 'catatan pakan',
  water: 'catatan air',
  samplings: 'sampling',
  mortality: 'catatan kematian',
  activities: 'aktivitas',
  harvests: 'panen',
  expenses: 'pengeluaran',
  incomes: 'pemasukan',
  journal: 'jurnal',
  photos: 'foto',
  learning: 'progres belajar',
  favorites: 'bookmark',
  calcHistory: 'riwayat kalkulator',
};

export function tableLabel(t: UserTableName) {
  return TABLE_LABEL[t];
}

function fieldOk(v: unknown, type: FieldType): boolean {
  switch (type) {
    case 'date':
      return isValidISODate(v);
    case 'number':
      return typeof v === 'number' && Number.isFinite(v);
    case 'array':
      return Array.isArray(v);
    case 'boolean':
      return typeof v === 'boolean';
    default:
      return typeof v === 'string';
  }
}

/**
 * Membaca dan memvalidasi file backup TANPA mengubah data apa pun.
 * Melempar BackupError dengan pesan yang ramah bila file rusak.
 */
export function parseBackup(text: string): { backup: BackupFile; summary: BackupSummary } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new BackupError('File ini bukan JSON yang valid atau rusak. Pilih file backup dari aplikasi Ternak Lele.');
  }
  if (!raw || typeof raw !== 'object') throw new BackupError('File ini bukan backup Ternak Lele.');
  const b = raw as Partial<BackupFile>;
  if (b.app !== BACKUP_APP) throw new BackupError('File ini tidak dibuat oleh aplikasi Ternak Lele.');
  if (typeof b.format !== 'number' || b.format > BACKUP_FORMAT) {
    throw new BackupError('Backup ini dibuat oleh versi aplikasi yang lebih baru. Perbarui aplikasi terlebih dahulu.');
  }
  if (!b.data || typeof b.data !== 'object') throw new BackupError('Bagian data pada file backup tidak ditemukan.');

  const warnings: string[] = [];
  const counts: BackupSummary['counts'] = {};
  const clean: BackupFile['data'] = {};
  for (const t of USER_TABLES) {
    const rows = (b.data as Record<string, unknown>)[t];
    if (rows === undefined) continue;
    if (!Array.isArray(rows)) throw new BackupError(`Bagian "${TABLE_LABEL[t]}" pada backup rusak.`);
    const pk = PRIMARY_KEY[t];
    const req = REQUIRED[t] ?? {};
    const seen = new Set<string>();
    const valid: unknown[] = [];
    let skipped = 0;
    for (const row of rows) {
      if (!row || typeof row !== 'object') {
        skipped++;
        continue;
      }
      const r = row as Record<string, unknown>;
      const key = r[pk];
      if (typeof key !== 'string' || !key || seen.has(key) || !Object.entries(req).every(([f, type]) => fieldOk(r[f], type))) {
        skipped++;
        continue;
      }
      seen.add(key);
      valid.push(row);
    }
    if (skipped) warnings.push(`${skipped} catatan ${TABLE_LABEL[t]} rusak dan akan dilewati.`);
    (clean as Record<string, unknown[]>)[t] = valid;
    counts[t] = valid.length;
  }

  // Periksa relasi: catatan yang menunjuk ke siklus/kolam yang tidak ada.
  const pondIds = new Set(((clean.ponds ?? []) as { id: string }[]).map((p) => p.id));
  const cycles = ((clean.cycles ?? []) as { id: string; pondId: string }[]).filter((c) => pondIds.has(c.pondId));
  if (clean.cycles && cycles.length !== clean.cycles.length) warnings.push(`${clean.cycles.length - cycles.length} siklus tanpa kolam dilewati.`);
  clean.cycles = cycles;
  counts.cycles = cycles.length;
  const cycleIds = new Set(cycles.map((c) => c.id));
  for (const t of ['stock', 'feedings', 'samplings', 'mortality', 'harvests'] as const) {
    const rows = (clean[t] ?? []) as { cycleId: string }[];
    const ok = rows.filter((r) => cycleIds.has(r.cycleId));
    if (ok.length !== rows.length) warnings.push(`${rows.length - ok.length} ${TABLE_LABEL[t]} tanpa siklus dilewati.`);
    if (clean[t]) {
      clean[t] = ok;
      counts[t] = ok.length;
    }
  }

  const total = Object.values(counts).reduce((s, n) => s + (n ?? 0), 0);
  const backup: BackupFile = {
    app: BACKUP_APP,
    format: b.format,
    schemaVersion: typeof b.schemaVersion === 'number' ? b.schemaVersion : 1,
    exportedAt: typeof b.exportedAt === 'string' ? b.exportedAt : '',
    settings: b.settings && typeof b.settings === 'object' ? b.settings : undefined,
    data: clean,
  };
  return { backup, summary: { exportedAt: backup.exportedAt, counts, total, warnings } };
}

export type ImportMode = 'merge' | 'replace';

/**
 * Memulihkan backup yang SUDAH divalidasi dalam satu transaksi IndexedDB:
 * jika ada langkah yang gagal, seluruh perubahan dibatalkan dan data lama
 * tetap utuh. Mode `replace` mengosongkan data lalu mengisi dari backup;
 * `merge` hanya menambahkan catatan yang id-nya belum ada.
 */
export async function restoreBackup(backup: BackupFile, mode: ImportMode): Promise<number> {
  const photos = ((backup.data.photos ?? []) as SerializedPhoto[])
    .map((p) => {
      try {
        const blob = dataUrlToBlob(p.dataUrl);
        return { id: p.id, width: p.width ?? 0, height: p.height ?? 0, size: blob.size, createdAt: p.createdAt ?? Date.now(), blob } as Photo;
      } catch {
        return null;
      }
    })
    .filter((p): p is Photo => !!p);

  let added = 0;
  await db.transaction('rw', USER_TABLES.map((t) => db.table(t)), async () => {
    if (mode === 'replace') {
      for (const t of USER_TABLES) await db.table(t).clear();
    }
    for (const t of USER_TABLES) {
      const rows = t === 'photos' ? photos : ((backup.data[t] ?? []) as Record<string, unknown>[]);
      if (!rows.length) continue;
      const table = db.table(t);
      let toAdd = rows as unknown as Record<string, unknown>[];
      if (mode === 'merge') {
        const existing = new Set((await table.toCollection().primaryKeys()) as string[]);
        toAdd = toAdd.filter((r) => !existing.has(r[PRIMARY_KEY[t]] as string));
      }
      if (toAdd.length) {
        await table.bulkPut(toAdd);
        added += toAdd.length;
      }
    }
  });
  if (mode === 'replace' && backup.settings?.waterRanges) {
    updateSettings({ waterRanges: { ...getSettings().waterRanges, ...backup.settings.waterRanges } });
  }
  return added;
}
