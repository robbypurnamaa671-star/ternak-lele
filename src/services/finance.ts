import { db } from '../db/db';
import type { ExpenseRecord, HarvestRecord, IncomeRecord } from '../models/types';
import { isValidISODate } from '../utils/dates';
import { optionalPositive, optionalText, requireInt, requirePositive, stamp, touch, ValidationError } from './base';

// ------------------------------------------------------------ Pengeluaran & pemasukan

export type ExpenseInput = Omit<ExpenseRecord, 'id' | 'createdAt' | 'updatedAt' | 'source'>;
export type IncomeInput = Omit<IncomeRecord, 'id' | 'createdAt' | 'updatedAt' | 'harvestId'>;

async function resolveLinks(pondId?: string, cycleId?: string) {
  if (cycleId) {
    const c = await db.cycles.get(cycleId);
    if (!c) throw new ValidationError('Siklus tidak ditemukan.', 'cycleId');
    return { pondId: c.pondId, cycleId };
  }
  return { pondId: pondId || undefined, cycleId: undefined };
}

/**
 * Mencari transaksi yang tampak sama (tanggal, nominal, kategori, keterangan)
 * untuk mencegah pencatatan ganda tanpa sengaja.
 */
export async function findDuplicate(
  table: 'expenses' | 'incomes',
  t: { date: string; amount: number; category: string; description: string },
  excludeId?: string,
): Promise<boolean> {
  const rows = (await db.table(table).where('[date+amount]').equals([t.date, t.amount]).toArray()) as (ExpenseRecord | IncomeRecord)[];
  return rows.some((r) => r.id !== excludeId && r.category === t.category && r.description.trim().toLowerCase() === t.description.trim().toLowerCase());
}

export class DuplicateError extends Error {}

export async function saveExpense(input: ExpenseInput, id?: string, allowDuplicate = false): Promise<void> {
  if (!isValidISODate(input.date)) throw new ValidationError('Tanggal tidak valid.', 'date');
  const links = await resolveLinks(input.pondId, input.cycleId);
  const data = {
    date: input.date,
    category: input.category,
    kind: input.kind,
    amount: Math.round(requirePositive(input.amount, 'Nominal', 'amount', { max: 100_000_000_000 })),
    description: optionalText(input.description, 200),
    ...links,
  };
  if (!allowDuplicate && (await findDuplicate('expenses', data, id))) {
    throw new DuplicateError('Transaksi dengan tanggal, nominal, kategori, dan keterangan yang sama sudah ada.');
  }
  if (id) await db.expenses.update(id, touch(data));
  else await db.expenses.add({ ...stamp(data, 'exp_'), source: 'manual' } as ExpenseRecord);
}

export async function saveIncome(input: IncomeInput, id?: string, allowDuplicate = false): Promise<void> {
  if (!isValidISODate(input.date)) throw new ValidationError('Tanggal tidak valid.', 'date');
  const links = await resolveLinks(input.pondId, input.cycleId);
  const data = {
    date: input.date,
    category: input.category,
    amount: Math.round(requirePositive(input.amount, 'Nominal', 'amount', { max: 100_000_000_000 })),
    description: optionalText(input.description, 200),
    ...links,
  };
  if (!allowDuplicate && (await findDuplicate('incomes', data, id))) {
    throw new DuplicateError('Transaksi dengan tanggal, nominal, kategori, dan keterangan yang sama sudah ada.');
  }
  if (id) await db.incomes.update(id, touch(data));
  else await db.incomes.add(stamp(data, 'inc_') as IncomeRecord);
}

export async function deleteExpense(id: string) {
  await db.transaction('rw', [db.expenses, db.cycles], async () => {
    await db.cycles.filter((c) => c.seedExpenseId === id).modify({ seedExpenseId: undefined });
    await db.expenses.delete(id);
  });
}

export async function deleteIncome(id: string) {
  await db.transaction('rw', [db.incomes, db.harvests], async () => {
    await db.harvests.filter((h) => h.incomeId === id).modify({ incomeId: undefined });
    await db.incomes.delete(id);
  });
}

// ------------------------------------------------------------ Panen

export type HarvestInput = Omit<HarvestRecord, 'id' | 'createdAt' | 'updatedAt' | 'pondId' | 'incomeId'> & {
  /** Catat hasil penjualan sebagai pemasukan. */
  recordIncome: boolean;
};

export function harvestRevenue(h: Pick<HarvestRecord, 'totalWeightKg' | 'pricePerKg'>): number {
  return h.pricePerKg ? Math.round(h.totalWeightKg * h.pricePerKg) : 0;
}

export async function saveHarvest(input: HarvestInput, id?: string): Promise<void> {
  const c = await db.cycles.get(input.cycleId);
  if (!c) throw new ValidationError('Pilih siklus budidaya.', 'cycleId');
  if (!isValidISODate(input.date)) throw new ValidationError('Tanggal panen tidak valid.', 'date');
  const data = {
    cycleId: c.id,
    pondId: c.pondId,
    date: input.date,
    fishCount: input.fishCount === undefined ? undefined : requireInt(input.fishCount, 'Jumlah ikan dipanen', 'fishCount', { max: 10_000_000 }),
    totalWeightKg: requirePositive(input.totalWeightKg, 'Total berat panen', 'totalWeightKg', { max: 1_000_000 }),
    pricePerKg: optionalPositive(input.pricePerKg, 'Harga jual per kg', 'pricePerKg', 10_000_000),
    buyer: optionalText(input.buyer, 80),
    isFinal: !!input.isFinal,
    notes: optionalText(input.notes, 1000),
  };
  if (input.recordIncome && !data.pricePerKg) {
    throw new ValidationError('Isi harga jual per kg untuk mencatat pemasukan.', 'pricePerKg');
  }
  const revenue = harvestRevenue(data);
  await db.transaction('rw', [db.harvests, db.incomes], async () => {
    const old = id ? await db.harvests.get(id) : undefined;
    const harvestId = old?.id ?? stamp({}, 'hv_').id;
    let incomeId = old?.incomeId;
    const incomeData = {
      date: data.date,
      category: 'penjualan_lele' as const,
      amount: revenue,
      description: `Panen ${c.name}${data.buyer ? ` – ${data.buyer}` : ''}`,
      pondId: c.pondId,
      cycleId: c.id,
      harvestId,
    };
    if (input.recordIncome && revenue > 0) {
      if (incomeId && (await db.incomes.get(incomeId))) await db.incomes.update(incomeId, touch(incomeData));
      else {
        const inc = stamp(incomeData, 'inc_') as IncomeRecord;
        await db.incomes.add(inc);
        incomeId = inc.id;
      }
    } else if (incomeId) {
      await db.incomes.delete(incomeId);
      incomeId = undefined;
    }
    if (old) await db.harvests.put({ ...old, ...data, incomeId, updatedAt: Date.now() });
    else {
      const now = Date.now();
      await db.harvests.add({ ...data, id: harvestId, incomeId, createdAt: now, updatedAt: now });
    }
  });
}

export async function deleteHarvest(id: string): Promise<void> {
  await db.transaction('rw', [db.harvests, db.incomes], async () => {
    const h = await db.harvests.get(id);
    if (h?.incomeId) await db.incomes.delete(h.incomeId);
    await db.harvests.delete(id);
  });
}

