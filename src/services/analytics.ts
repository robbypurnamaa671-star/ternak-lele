import type {
  CultivationCycle,
  ExpenseRecord,
  FeedingRecord,
  FishMortalityRecord,
  FishStockRecord,
  GrowthSamplingRecord,
  HarvestRecord,
  IncomeRecord,
} from '../models/types';
import { biomassKg, fcr, mortalityPct, survivalRate } from '../calculators/formulas';
import { daysBetween, today } from '../utils/dates';
import { ACTIVE_STATUSES } from '../constants/options';

export interface CycleData {
  cycle: CultivationCycle;
  stock: FishStockRecord[];
  feedings: FeedingRecord[];
  mortality: FishMortalityRecord[];
  samplings: GrowthSamplingRecord[];
  harvests: HarvestRecord[];
  expenses: ExpenseRecord[];
  incomes: IncomeRecord[];
}

export interface CycleSummary {
  stocked: number;
  added: number;
  removed: number;
  dead: number;
  harvestedCount: number;
  /** true bila sebagian jumlah panen diperkirakan dari berat ÷ berat rata-rata */
  harvestedCountEstimated: boolean;
  harvestKg: number;
  harvestRevenue: number;
  /** populasi berdasarkan catatan pengguna */
  population: number;
  latestAvgWeightG?: number;
  latestSamplingDate?: string;
  /** perkiraan biomassa yang masih di kolam */
  biomassKg?: number;
  totalFeedKg: number;
  feedCostEstimate: number;
  feedCostKnown: boolean;
  mortalityPct?: number;
  /** SR = (populasi tersisa + dipanen) ÷ (benih + tambahan − pindah keluar) */
  survivalPct?: number;
  fcr?: number;
  fcrNote?: string;
  doc: number;
  daysToTarget?: number;
  estimatedHarvestKg?: number;
  progressPct?: number;
  expenseTotal: number;
  expenseOperational: number;
  expenseInvestment: number;
  incomeTotal: number;
  profit: number;
  isActive: boolean;
}

const sum = <T,>(arr: T[], f: (x: T) => number) => arr.reduce((s, x) => s + (f(x) || 0), 0);

export function summarizeCycle(d: CycleData, now: string = today()): CycleSummary {
  const { cycle } = d;
  const added = sum(d.stock.filter((s) => s.type === 'tambah' || s.type === 'koreksi_tambah'), (s) => s.count);
  const removed = sum(d.stock.filter((s) => s.type === 'pindah_keluar' || s.type === 'koreksi_kurang'), (s) => s.count);
  const dead = sum(d.mortality, (m) => m.count);

  const samplings = [...d.samplings].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt);
  const latest = samplings[samplings.length - 1];
  const latestAvg = latest && latest.sampleCount > 0 ? latest.sampleWeightG / latest.sampleCount : undefined;

  let harvestedCount = 0;
  let estimated = false;
  for (const h of d.harvests) {
    if (h.fishCount !== undefined) harvestedCount += h.fishCount;
    else {
      // Perkiraan jumlah ekor dari berat panen ÷ berat rata-rata sampling terakhir sebelum panen.
      const before = samplings.filter((s) => s.date <= h.date).pop() ?? latest;
      const avg = before && before.sampleCount > 0 ? before.sampleWeightG / before.sampleCount : cycle.targetWeightG;
      if (avg && avg > 0) {
        harvestedCount += Math.round((h.totalWeightKg * 1000) / avg);
        estimated = true;
      }
    }
  }
  const harvestKg = sum(d.harvests, (h) => h.totalWeightKg);
  const harvestRevenue = sum(d.harvests, (h) => (h.pricePerKg ? h.totalWeightKg * h.pricePerKg : 0));

  const netStocked = cycle.seedCount + added - removed;
  const population = Math.max(0, netStocked - dead - harvestedCount);
  const isFinal = d.harvests.some((h) => h.isFinal);
  const remaining = isFinal ? 0 : population;
  const bio = latestAvg !== undefined ? biomassKg(remaining, latestAvg) : undefined;

  const totalFeedKg = sum(d.feedings, (f) => f.amountKg);
  const feedCostEstimate = sum(d.feedings, (f) => (f.pricePerKg ? f.amountKg * f.pricePerKg : 0));
  const feedCostKnown = d.feedings.length > 0 && d.feedings.every((f) => !!f.pricePerKg);

  // FCR = total pakan ÷ (biomassa sekarang + biomassa dipanen − biomassa awal)
  let fcrValue: number | undefined;
  let fcrNote: string | undefined;
  if (totalFeedKg > 0 && (bio !== undefined || harvestKg > 0)) {
    const initial = cycle.seedWeightG ? biomassKg(cycle.seedCount + added, cycle.seedWeightG) : 0;
    const r = fcr({ totalFeedKg, initialBiomassKg: initial, finalBiomassKg: (bio ?? 0) + harvestKg });
    fcrValue = r.fcr;
    fcrNote = cycle.seedWeightG ? undefined : 'Berat benih awal tidak diisi, biomassa awal dianggap 0.';
  }

  const survivalPct = netStocked > 0 ? survivalRate(netStocked, Math.max(0, netStocked - dead)) : undefined;

  const doc = Math.max(0, daysBetween(cycle.startDate, now));
  const daysToTarget = cycle.targetHarvestDate ? daysBetween(now, cycle.targetHarvestDate) : undefined;
  const estimatedHarvestKg = cycle.targetWeightG && remaining > 0 ? biomassKg(remaining, cycle.targetWeightG) : undefined;

  let progressPct: number | undefined;
  const isActive = ACTIVE_STATUSES.includes(cycle.status);
  if (!isActive) progressPct = cycle.status === 'selesai' ? 100 : undefined;
  else if (cycle.targetHarvestDate) {
    const total = daysBetween(cycle.startDate, cycle.targetHarvestDate);
    progressPct = total > 0 ? Math.min(100, Math.max(0, (doc / total) * 100)) : undefined;
  } else if (latestAvg && cycle.targetWeightG) {
    progressPct = Math.min(100, (latestAvg / cycle.targetWeightG) * 100);
  }

  const expenseTotal = sum(d.expenses, (e) => e.amount);
  const expenseInvestment = sum(d.expenses.filter((e) => e.kind === 'investasi'), (e) => e.amount);
  const incomeTotal = sum(d.incomes, (i) => i.amount);

  return {
    stocked: cycle.seedCount,
    added,
    removed,
    dead,
    harvestedCount,
    harvestedCountEstimated: estimated,
    harvestKg,
    harvestRevenue,
    population: remaining,
    latestAvgWeightG: latestAvg,
    latestSamplingDate: latest?.date,
    biomassKg: bio,
    totalFeedKg,
    feedCostEstimate,
    feedCostKnown,
    mortalityPct: mortalityPct(dead, cycle.seedCount + added),
    survivalPct,
    fcr: fcrValue,
    fcrNote,
    doc,
    daysToTarget,
    estimatedHarvestKg,
    progressPct,
    expenseTotal,
    expenseOperational: expenseTotal - expenseInvestment,
    expenseInvestment,
    incomeTotal,
    profit: incomeTotal - expenseTotal,
    isActive,
  };
}

/** Mengelompokkan jumlah per hari (YYYY-MM-DD) untuk grafik. */
export function groupByDate<T>(rows: T[], date: (r: T) => string, value: (r: T) => number): Map<string, number> {
  const m = new Map<string, number>();
  for (const r of rows) m.set(date(r), (m.get(date(r)) ?? 0) + value(r));
  return new Map([...m.entries()].sort((a, b) => a[0].localeCompare(b[0])));
}
