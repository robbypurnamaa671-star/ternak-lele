import { db } from '../db/db';
import type { CycleData } from './analytics';

/** Memuat seluruh catatan satu siklus untuk perhitungan ringkasan. */
export async function loadCycleData(cycleId: string): Promise<CycleData | null> {
  const cycle = await db.cycles.get(cycleId);
  if (!cycle) return null;
  const [stock, feedings, mortality, samplings, harvests, expenses, incomes] = await Promise.all([
    db.stock.where('cycleId').equals(cycleId).toArray(),
    db.feedings.where('cycleId').equals(cycleId).toArray(),
    db.mortality.where('cycleId').equals(cycleId).toArray(),
    db.samplings.where('cycleId').equals(cycleId).toArray(),
    db.harvests.where('cycleId').equals(cycleId).toArray(),
    db.expenses.where('cycleId').equals(cycleId).toArray(),
    db.incomes.where('cycleId').equals(cycleId).toArray(),
  ]);
  return { cycle, stock, feedings, mortality, samplings, harvests, expenses, incomes };
}

/** Memuat data semua siklus sekaligus (lebih efisien untuk dashboard/statistik). */
export async function loadAllCycleData(): Promise<CycleData[]> {
  const [cycles, stock, feedings, mortality, samplings, harvests, expenses, incomes] = await Promise.all([
    db.cycles.toArray(),
    db.stock.toArray(),
    db.feedings.toArray(),
    db.mortality.toArray(),
    db.samplings.toArray(),
    db.harvests.toArray(),
    db.expenses.toArray(),
    db.incomes.toArray(),
  ]);
  const by = <T extends { cycleId?: string }>(rows: T[]) => {
    const m = new Map<string, T[]>();
    for (const r of rows) {
      if (!r.cycleId) continue;
      const arr = m.get(r.cycleId);
      if (arr) arr.push(r);
      else m.set(r.cycleId, [r]);
    }
    return m;
  };
  const s = by(stock), f = by(feedings), m = by(mortality), sa = by(samplings), h = by(harvests), e = by(expenses), i = by(incomes);
  return cycles.map((cycle) => ({
    cycle,
    stock: s.get(cycle.id) ?? [],
    feedings: f.get(cycle.id) ?? [],
    mortality: m.get(cycle.id) ?? [],
    samplings: sa.get(cycle.id) ?? [],
    harvests: h.get(cycle.id) ?? [],
    expenses: e.get(cycle.id) ?? [],
    incomes: i.get(cycle.id) ?? [],
  }));
}
