import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { AlertTriangle, DatabaseBackup, FileSpreadsheet, FileUp, HardDrive, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Banner, Button, Card, KV, Section, Segmented } from '../../components/ui';
import { ConfirmDialog } from '../../components/Sheet';
import { db, USER_TABLES } from '../../db/db';
import { backupFileName, BackupError, createBackup, parseBackup, restoreBackup, tableLabel, type BackupFile, type BackupSummary, type ImportMode } from '../../services/backup';
import { csvFileName, cyclesCsv, harvestsCsv, transactionsCsv } from '../../services/csv';
import { exportTextFile, readFileAsText } from '../../services/files';
import { photoStorageBytes } from '../../services/photos';
import { rescheduleAllReminders } from '../../services/notifications';
import { formatTimestamp } from '../../utils/dates';
import { formatNumber } from '../../utils/format';
import { updateSettings, useSettings } from '../../utils/settings';
import { toast, toastError } from '../../utils/toast';

function formatBytes(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${formatNumber(b / 1024, 0)} KB`;
  return `${formatNumber(b / 1024 / 1024, 1)} MB`;
}

export default function Backup() {
  const settings = useSettings();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [pending, setPending] = useState<{ backup: BackupFile; summary: BackupSummary; fileName: string } | null>(null);
  const [mode, setMode] = useState<ImportMode>('merge');
  const [restoring, setRestoring] = useState(false);
  const [storage, setStorage] = useState<{ count: number; bytes: number } | null>(null);
  const totalRecords = useLiveQuery(async () => {
    let n = 0;
    for (const t of USER_TABLES) n += await db.table(t).count();
    return n;
  }, []);

  useEffect(() => {
    photoStorageBytes().then(setStorage).catch(() => setStorage(null));
  }, [totalRecords]);

  const doBackup = async () => {
    setBusy('backup');
    try {
      const b = await createBackup();
      const res = await exportTextFile(backupFileName(), JSON.stringify(b), 'application/json');
      updateSettings({ lastBackupAt: Date.now() });
      toast(res === 'downloaded' ? 'Backup diunduh' : 'Backup dibuat', 'Simpan file di tempat aman, misalnya Google Drive atau komputer.');
    } catch (e) {
      toastError(e, 'Gagal membuat backup');
    } finally {
      setBusy(null);
    }
  };

  const doCsv = async (kind: 'transaksi' | 'panen' | 'siklus') => {
    setBusy(kind);
    try {
      const content = kind === 'transaksi' ? await transactionsCsv() : kind === 'panen' ? await harvestsCsv() : await cyclesCsv();
      const res = await exportTextFile(csvFileName(kind === 'siklus' ? 'laporan-siklus' : kind), content, 'text/csv');
      if (res === 'downloaded') toast('File CSV diunduh');
    } catch (e) {
      toastError(e, 'Gagal mengekspor CSV');
    } finally {
      setBusy(null);
    }
  };

  const pickFile = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 200 * 1024 * 1024) {
      toastError(new Error('File terlalu besar untuk dipulihkan.'));
      return;
    }
    setBusy('read');
    try {
      const text = await readFileAsText(f);
      const parsed = parseBackup(text);
      setMode('merge');
      setPending({ ...parsed, fileName: f.name });
    } catch (e) {
      toastError(e, e instanceof BackupError ? e.message : 'File tidak dapat dibaca');
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const doRestore = async () => {
    if (!pending) return;
    setRestoring(true);
    try {
      const n = await restoreBackup(pending.backup, mode);
      await rescheduleAllReminders().catch(() => 0);
      toast('Restore berhasil', `${formatNumber(n, 0)} catatan dipulihkan.`);
      setPending(null);
    } catch (e) {
      toastError(e, 'Restore gagal. Data lama tidak diubah.');
    } finally {
      setRestoring(false);
    }
  };

  const daysSince = settings.lastBackupAt ? Math.floor((Date.now() - settings.lastBackupAt) / 86400000) : null;

  return (
    <div className="stack">
      <PageHeader title="Backup & ekspor" back="/profil" />

      <Banner tone={daysSince === null || daysSince > 14 ? 'warning' : 'success'} icon={<ShieldCheck size={18} />} title={settings.lastBackupAt ? `Backup terakhir: ${formatTimestamp(settings.lastBackupAt)}` : 'Belum pernah membuat backup'}>
        Semua data hanya tersimpan di ponsel ini. Bila aplikasi dihapus atau ponsel hilang, data ikut hilang. Buat backup secara rutin dan simpan filenya di tempat lain. Keamanan file backup menjadi tanggung jawab Anda.
      </Banner>

      <Section title="Backup data (JSON)">
        <Card>
          <KV k="Jumlah catatan" v={totalRecords === undefined ? '…' : formatNumber(totalRecords, 0)} />
          {storage && <KV k="Foto jurnal" v={`${storage.count} foto · ${formatBytes(storage.bytes)}`} />}
          <p className="small subtle">Backup berisi seluruh data: kolam, siklus, catatan harian, keuangan, jurnal beserta foto, progres belajar, dan batas kualitas air.</p>
          <Button block icon={<DatabaseBackup size={18} />} loading={busy === 'backup'} onClick={doBackup}>
            Buat backup sekarang
          </Button>
        </Card>
      </Section>

      <Section title="Pulihkan dari backup">
        <Card>
          <p className="small subtle" style={{ marginTop: 0 }}>
            Pilih file <b>.json</b> hasil backup aplikasi ini. File diperiksa terlebih dahulu; data Anda tidak diubah sebelum Anda menyetujui.
          </p>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => pickFile(e.target.files?.[0])} />
          <Button block variant="secondary" icon={<FileUp size={18} />} loading={busy === 'read'} onClick={() => fileRef.current?.click()}>
            Pilih file backup
          </Button>
        </Card>
      </Section>

      <Section title="Ekspor CSV (Excel / Spreadsheet)">
        <Card>
          <div className="stack">
            <Button variant="soft" icon={<FileSpreadsheet size={18} />} loading={busy === 'transaksi'} onClick={() => doCsv('transaksi')}>
              Data transaksi keuangan
            </Button>
            <Button variant="soft" icon={<FileSpreadsheet size={18} />} loading={busy === 'panen'} onClick={() => doCsv('panen')}>
              Data panen
            </Button>
            <Button variant="soft" icon={<FileSpreadsheet size={18} />} loading={busy === 'siklus'} onClick={() => doCsv('siklus')}>
              Laporan per siklus
            </Button>
            <p className="tiny subtle" style={{ margin: 0 }}>
              Pemisah kolom titik koma (;) dan desimal koma, sesuai pengaturan Excel berbahasa Indonesia.
            </p>
          </div>
        </Card>
      </Section>

      <div className="row tiny subtle">
        <HardDrive size={14} /> File disimpan lewat menu bagikan Android. Aplikasi tidak meminta izin penyimpanan.
      </div>

      <ConfirmDialog
        open={!!pending}
        title="Pulihkan backup ini?"
        confirmLabel={mode === 'replace' ? 'Ganti semua data' : 'Gabungkan'}
        danger={mode === 'replace'}
        busy={restoring}
        onConfirm={doRestore}
        onCancel={() => setPending(null)}
        message={
          pending && (
            <div>
              <div className="small">
                <b>{pending.fileName}</b>
                <br />
                Dibuat: {pending.summary.exportedAt ? formatTimestamp(Date.parse(pending.summary.exportedAt)) : '—'} · {formatNumber(pending.summary.total, 0)} catatan
              </div>
              <div className="tiny subtle mt-1">
                {Object.entries(pending.summary.counts)
                  .filter(([, c]) => c)
                  .map(([t, c]) => `${formatNumber(c ?? 0, 0)} ${tableLabel(t as (typeof USER_TABLES)[number])}`)
                  .join(', ')}
              </div>
              {pending.summary.warnings.length > 0 && (
                <div className="mt-2">
                  <Banner tone="warning" icon={<AlertTriangle size={18} />}>
                    {pending.summary.warnings.slice(0, 4).map((w) => (
                      <div key={w}>{w}</div>
                    ))}
                  </Banner>
                </div>
              )}
            </div>
          )
        }
      >
        <Segmented
          options={[
            { value: 'merge', label: 'Gabungkan' },
            { value: 'replace', label: 'Ganti semua' },
          ]}
          value={mode}
          onChange={setMode}
        />
        <p className="tiny subtle mt-2" style={{ marginBottom: 0 }}>
          {mode === 'merge'
            ? 'Catatan dari backup ditambahkan; catatan yang sudah ada di ponsel tidak diubah.'
            : 'Semua data di ponsel ini diganti dengan isi backup. Penggantian dilakukan dalam satu proses: bila gagal, data lama tetap utuh.'}
        </p>
      </ConfirmDialog>
    </div>
  );
}
