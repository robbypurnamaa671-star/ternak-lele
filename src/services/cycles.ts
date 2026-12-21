import { db } from '../db/db';
import type { CultivationCycle, CycleStatus, ExpenseRecord, FishStockRecord } from '../models/types';
import { isValidISODate, today } from '../utils/dates';
import { optionalPositive, optionalText, requireInt, requireText, stamp, touch, ValidationError } from './base';

export type CycleInput = Omit<CultivationCycle, 'id' | 'createdAt' | 'updatedAt' | 'statusHistory' | 'seedExpenseId'> & {
  /** Catat pembelian benih sebagai pengeluaran (jumlah × harga per ekor). */
  recordSeedExpense?: boolean;
};

function validate(input: CycleInput) {
  const name = requireText(input.name, 'Nama siklus', 'name', 60);
  if (!input.pondId) throw new ValidationError('Pilih kolam untuk siklus ini.', 'pondId');
  if (!isValidISODate(input.startDate)) throw new ValidationError('Tanggal mulai tidak valid.', 'startDate');
  const seedCount = requireInt(input.seedCount, 'Jumlah benih awal', 'seedCount', { max: 10_000_000 });
  if (input.targetHarvestDate) {
    if (!isValidISODate(input.targetHarvestDate)) throw new ValidationError('Target tanggal panen tidak valid.', 'targetHarvestDate');
    if (input.targetHarvestDate < input.startDate) throw new ValidationError('Target panen tidak boleh sebelum tanggal mulai.', 'targetHarvestDate');
  }
  return {
    name,
    pondId: input.pondId,
    speciesId: input.speciesId || 'lainnya',
    startDate: input.startDate,
    seedCount,
    seedSize: optionalText(input.seedSize, 40),
    seedWeightG: optionalPositive(input.seedWeightG, 'Berat benih', 'seedWeightG', 1000),
    seedPricePerFish: optionalPositive(input.seedPricePerFish, 'Harga benih', 'seedPricePerFish', 1_000_000),
    seedSource: optionalText(input.seedSource, 80),
    targetWeightG: optionalPositive(input.targetWeightG, 'Target berat', 'targetWeightG', 10_000),
    targetHarvestDate: input.targetHarvestDate || undefined,
    status: input.status,
    notes: optionalText(input.notes),
  };
}

function seedExpenseFor(cycle: CultivationCycle): Omit<ExpenseRecord, 'id' | 'createdAt' | 'updatedAt'> | null {
  if (!cycle.seedPricePerFish || !(cycle.seedPricePerFish > 0)) return null;
  return {
    date: cycle.startDate,
    category: 'benih',
    kind: 'operasional',
    amount: Math.round(cycle.seedCount * cycle.seedPricePerFish),
    description: `Benih ${cycle.seedCount.toLocaleString('id-ID')} ekor – ${cycle.name}`,
    pondId: cycle.pondId,
    cycleId: cycle.id,
    source: 'benih_siklus',
  };
}

export async function createCycle(input: CycleInput): Promise<CultivationCycle> {
  const v = validate(input);
  const cycle: CultivationCycle = {
    ...stamp(v, 'cyc_'),
    statusHistory: [{ status: v.status, date: v.startDate }],
  };
  await db.transaction('rw', [db.cycles, db.expenses], async () => {
    if (input.recordSeedExpense) {
      const exp = seedExpenseFor(cycle);
      if (exp) {
        const e = stamp(exp, 'exp_') as ExpenseRecord;
        await db.expenses.add(e);
        cycle.seedExpenseId = e.id;
      }
    }
    await db.cycles.add(cycle);
  });
  return cycle;
}

export async function updateCycle(id: string, input: CycleInput): Promise<void> {
  const v = validate(input);
  await db.transaction('rw', [db.cycles, db.expenses], async () => {
    const old = await db.cycles.get(id);
    if (!old) throw new ValidationError('Siklus tidak ditemukan.');
    const next: CultivationCycle = { ...old, ...v, updatedAt: Date.now() };
    if (v.status !== old.status) next.statusHistory = [...old.statusHistory, { status: v.status, date: today() }];
    // Selaraskan pengeluaran benih otomatis.
    const exp = seedExpenseFor(next);
    if (old.seedExpenseId) {
      if (exp && input.recordSeedExpense !== false) await db.expenses.update(old.seedExpenseId, touch(exp));
      else {
        await db.expenses.delete(old.seedExpenseId);
        next.seedExpenseId = undefined;
      }
    } else if (exp && input.recordSeedExpense) {
      const e = stamp(exp, 'exp_') as ExpenseRecord;
      await db.expenses.add(e);
      next.seedExpenseId = e.id;
    }
    await db.cycles.put(next);
  });
}

/** Status dikendalikan pengguna; tidak pernah berubah otomatis berdasarkan tanggal. */
export async function setCycleStatus(id: string, status: CycleStatus, date: string = today(), note?: string): Promise<void> {
  if (!isValidISODate(date)) throw new ValidationError('Tanggal tidak valid.');
  const c = await db.cycles.get(id);
  if (!c) throw new ValidationError('Siklus tidak ditemukan.');
  if (c.status === status) return;
  await db.cycles.update(id, touch({ status, statusHistory: [...c.statusHistory, { status, date, note: note?.trim() || undefined }] }));
}

export async function cycleDependents(id: string) {
  const counts = await Promise.all([
    db.feedings.where('cycleId').equals(id).count(),
    db.water.where('cycleId').equals(id).count(),
    db.samplings.where('cycleId').equals(id).count(),
    db.mortality.where('cycleId').equals(id).count(),
    db.harvests.where('cycleId').equals(id).count(),
    db.stock.where('cycleId').equals(id).count(),
  ]);
  return counts.reduce((s, n) => s + n, 0);
}

/**
 * Menghapus siklus dan catatan teknisnya. Transaksi keuangan tetap disimpan
 * (tautan siklusnya dilepas), kecuali pengeluaran benih yang dibuat otomatis
 * dan pemasukan otomatis dari panen jika `deleteLinkedFinance` true.
 */
export async function deleteCycle(id: string, deleteLinkedFinance = false): Promise<void> {
  await db.transaction(
    'rw',
    [db.cycles, db.feedings, db.water, db.samplings, db.mortality, db.harvests, db.stock, db.expenses, db.incomes, db.activities, db.journal],
    async () => {
      const c = await db.cycles.get(id);
      if (!c) return;
      if (deleteLinkedFinance) {
        if (c.seedExpenseId) await db.expenses.delete(c.seedExpenseId);
        const incomeIds = (await db.harvests.where('cycleId').equals(id).toArray()).map((h) => h.incomeId).filter((x): x is string => !!x);
        await db.incomes.bulkDelete(incomeIds);
      }
      for (const t of [db.feedings, db.samplings, db.mortality, db.harvests, db.stock]) {
        await t.where('cycleId').equals(id).delete();
      }
      await db.water.where('cycleId').equals(id).modify({ cycleId: undefined });
      await db.expenses.where('cycleId').equals(id).modify({ cycleId: undefined });
      await db.incomes.where('cycleId').equals(id).modify({ cycleId: undefined, harvestId: undefined });
      await db.activities.where('cycleId').equals(id).modify({ cycleId: undefined });
      await db.journal.where('cycleId').equals(id).modify({ cycleId: undefined });
      await db.cycles.delete(id);
    },
  );
}

// ------------------------------------------------------------ Perubahan stok

export type StockInput = Omit<FishStockRecord, 'id' | 'createdAt' | 'updatedAt' | 'pondId'>;

export async function saveStockRecord(input: StockInput, id?: string): Promise<void> {
  const c = await db.cycles.get(input.cycleId);
  if (!c) throw new ValidationError('Pilih siklus.', 'cycleId');
  if (!isValidISODate(input.date)) throw new ValidationError('Tanggal tidak valid.', 'date');
  const data = {
    cycleId: c.id,
    pondId: c.pondId,
    date: input.date,
    type: input.type,
    count: requireInt(input.count, 'Jumlah ikan', 'count', { max: 10_000_000 }),
    notes: optionalText(input.notes, 500),
  };
  if (id) await db.stock.update(id, touch(data));
  else await db.stock.add(stamp(data, 'stk_') as FishStockRecord);
}
