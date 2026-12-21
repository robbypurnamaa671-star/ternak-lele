import { db } from '../db/db';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, CYCLE_STATUSES, COST_KINDS, labelOf } from '../constants/options';
import { speciesName } from '../constants/species';
import { summarizeCycle } from './analytics';
import { loadCycleData } from './queries';
import { today } from '../utils/dates';

/**
 * Ekspor CSV. Memakai pemisah titik koma (;) dan BOM UTF-8 agar langsung
 * terbaca rapi di Excel/Google Sheets dengan pengaturan bahasa Indonesia.
 * Angka ditulis dengan koma desimal.
 */
const SEP = ';';

function cell(v: unknown): string {
  if (v === undefined || v === null) return '';
  let s: string;
  if (typeof v === 'number') s = Number.isFinite(v) ? String(Math.round(v * 1000) / 1000).replace('.', ',') : '';
  else s = String(v);
  // Cegah formula injection di aplikasi spreadsheet.
  if (/^[=+\-@]/.test(s) && typeof v !== 'number') s = `'${s}`;
  if (/[";\n\r]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function toCsv(header: string[], rows: unknown[][]): string {
  return '\uFEFF' + [header, ...rows].map((r) => r.map(cell).join(SEP)).join('\r\n') + '\r\n';
}

async function names() {
  const ponds = new Map((await db.ponds.toArray()).map((p) => [p.id, p.name]));
  const cycles = new Map((await db.cycles.toArray()).map((c) => [c.id, c.name]));
  return { pond: (id?: string) => (id ? ponds.get(id) ?? '' : ''), cycle: (id?: string) => (id ? cycles.get(id) ?? '' : '') };
}

export async function transactionsCsv(): Promise<string> {
  const n = await names();
  const ex = await db.expenses.toArray();
  const inc = await db.incomes.toArray();
  const rows: unknown[][] = [
    ...ex.map((e) => [e.date, 'Pengeluaran', labelOf(EXPENSE_CATEGORIES, e.category), labelOf(COST_KINDS, e.kind), e.description, n.pond(e.pondId), n.cycle(e.cycleId), -e.amount]),
    ...inc.map((i) => [i.date, 'Pemasukan', labelOf(INCOME_CATEGORIES, i.category), '', i.description, n.pond(i.pondId), n.cycle(i.cycleId), i.amount]),
  ].sort((a, b) => String(a[0]).localeCompare(String(b[0])));
  return toCsv(['Tanggal', 'Jenis', 'Kategori', 'Sifat biaya', 'Keterangan', 'Kolam', 'Siklus', 'Nominal (Rp)'], rows);
}

export async function harvestsCsv(): Promise<string> {
  const n = await names();
  const rows = (await db.harvests.orderBy('date').toArray()).map((h) => [
    h.date,
    n.pond(h.pondId),
    n.cycle(h.cycleId),
    h.fishCount ?? '',
    h.totalWeightKg,
    h.fishCount ? (h.totalWeightKg * 1000) / h.fishCount : '',
    h.pricePerKg ?? '',
    h.pricePerKg ? Math.round(h.totalWeightKg * h.pricePerKg) : '',
    h.buyer,
    h.isFinal ? 'Ya' : 'Tidak',
    h.notes,
  ]);
  return toCsv(['Tanggal', 'Kolam', 'Siklus', 'Jumlah ekor', 'Total berat (kg)', 'Rata-rata berat (g)', 'Harga per kg (Rp)', 'Pendapatan (Rp)', 'Pembeli', 'Panen terakhir', 'Catatan'], rows);
}

export async function cyclesCsv(): Promise<string> {
  const n = await names();
  const rows: unknown[][] = [];
  for (const c of await db.cycles.orderBy('startDate').toArray()) {
    const d = await loadCycleData(c.id);
    if (!d) continue;
    const s = summarizeCycle(d);
    rows.push([
      c.name,
      n.pond(c.pondId),
      speciesName(c.speciesId),
      labelOf(CYCLE_STATUSES, c.status),
      c.startDate,
      c.seedCount,
      s.added,
      s.removed,
      s.dead,
      s.mortalityPct ?? '',
      s.harvestedCount,
      s.harvestKg,
      s.population,
      s.latestAvgWeightG ?? '',
      s.totalFeedKg,
      s.fcr ?? '',
      s.survivalPct ?? '',
      s.expenseOperational,
      s.expenseInvestment,
      s.incomeTotal,
      s.profit,
    ]);
  }
  return toCsv(
    [
      'Siklus',
      'Kolam',
      'Jenis lele',
      'Status',
      'Mulai',
      'Benih awal',
      'Tebar tambahan',
      'Dipindah keluar',
      'Mati',
      'Kematian (%)',
      'Dipanen (ekor)',
      'Panen (kg)',
      'Populasi tercatat',
      'Berat rata-rata terakhir (g)',
      'Total pakan (kg)',
      'FCR (estimasi)',
      'SR (%)',
      'Biaya operasional (Rp)',
      'Biaya investasi (Rp)',
      'Pemasukan (Rp)',
      'Laba/rugi tercatat (Rp)',
    ],
    rows,
  );
}

export function csvFileName(kind: string) {
  return `ternak-lele-${kind}-${today()}.csv`;
}
