/**
 * Rumus kalkulator budidaya lele. Fungsi murni (tanpa efek samping) sehingga
 * mudah diuji (lihat tests/calculators.test.ts). Semua hasil adalah ESTIMASI
 * berdasarkan input pengguna, bukan hasil nyata.
 */

const safe = (n: number) => (Number.isFinite(n) ? n : 0);

// ------------------------------------------------------------ A. Volume kolam

export type VolumeShape = 'persegi' | 'bulat' | 'trapesium';

export interface VolumeInput {
  shape: VolumeShape;
  /** meter */
  length?: number;
  width?: number;
  diameter?: number;
  /** ukuran dasar untuk kolam tanah miring (trapesium) */
  bottomLength?: number;
  bottomWidth?: number;
  /** tinggi air, meter */
  waterHeight: number;
}

export interface VolumeResult {
  surfaceAreaM2: number;
  volumeM3: number;
  volumeL: number;
}

/**
 * - Persegi panjang: V = p × l × t
 * - Bulat (silinder): V = π × (d/2)² × t
 * - Trapesium (kolam tanah dengan dinding miring, rumus prismoida):
 *   V = t/6 × (A_atas + A_bawah + 4 × A_tengah)
 */
export function pondVolume(i: VolumeInput): VolumeResult {
  const h = Math.max(0, i.waterHeight || 0);
  let area = 0;
  let volume = 0;
  if (i.shape === 'bulat') {
    const r = Math.max(0, i.diameter || 0) / 2;
    area = Math.PI * r * r;
    volume = area * h;
  } else if (i.shape === 'trapesium') {
    const L1 = Math.max(0, i.length || 0);
    const W1 = Math.max(0, i.width || 0);
    const L2 = Math.max(0, i.bottomLength || 0);
    const W2 = Math.max(0, i.bottomWidth || 0);
    const top = L1 * W1;
    const bottom = L2 * W2;
    const mid = ((L1 + L2) / 2) * ((W1 + W2) / 2);
    area = top;
    volume = (h / 6) * (top + bottom + 4 * mid);
  } else {
    area = Math.max(0, i.length || 0) * Math.max(0, i.width || 0);
    volume = area * h;
  }
  return { surfaceAreaM2: safe(area), volumeM3: safe(volume), volumeL: safe(volume * 1000) };
}

// ------------------------------------------------------------ B. Kebutuhan benih

export interface SeedInput {
  volumeM3: number;
  /** target kepadatan, ekor per m³ */
  targetDensity: number;
  /** jumlah benih yang ingin ditebar (opsional) */
  manualCount?: number;
}

export interface SeedResult {
  estimatedSeeds: number;
  actualDensity?: number;
  exceedsTarget: boolean;
  /** persen kepadatan aktual terhadap target */
  percentOfTarget?: number;
}

export function seedNeed(i: SeedInput): SeedResult {
  const vol = Math.max(0, i.volumeM3 || 0);
  const estimatedSeeds = Math.floor(vol * Math.max(0, i.targetDensity || 0));
  if (i.manualCount === undefined || !(vol > 0)) {
    return { estimatedSeeds, exceedsTarget: false };
  }
  const actualDensity = i.manualCount / vol;
  return {
    estimatedSeeds,
    actualDensity: safe(actualDensity),
    exceedsTarget: i.targetDensity > 0 && actualDensity > i.targetDensity,
    percentOfTarget: i.targetDensity > 0 ? safe((actualDensity / i.targetDensity) * 100) : undefined,
  };
}

// ------------------------------------------------------------ C. Kebutuhan pakan

export interface FeedInput {
  fishCount: number;
  avgWeightG: number;
  /** % dari biomassa per hari */
  feedingRatePct: number;
  /** berapa kali pemberian per hari */
  frequency: number;
  /** harga pakan per kg (opsional) */
  pricePerKg?: number;
}

export interface FeedResult {
  biomassKg: number;
  dailyKg: number;
  perFeedingKg: number;
  weeklyKg: number;
  dailyCost?: number;
  weeklyCost?: number;
}

/**
 * Biomassa (kg) = jumlah ikan × berat rata-rata (g) ÷ 1000
 * Pakan per hari (kg) = biomassa × (persentase ÷ 100)
 * Pakan per pemberian = pakan per hari ÷ frekuensi
 */
export function feedNeed(i: FeedInput): FeedResult {
  const biomassKg = Math.max(0, i.fishCount || 0) * Math.max(0, i.avgWeightG || 0) / 1000;
  const dailyKg = biomassKg * Math.max(0, i.feedingRatePct || 0) / 100;
  const freq = Math.max(1, Math.round(i.frequency || 1));
  const weeklyKg = dailyKg * 7;
  const res: FeedResult = { biomassKg, dailyKg, perFeedingKg: dailyKg / freq, weeklyKg };
  if (i.pricePerKg !== undefined && i.pricePerKg >= 0) {
    res.dailyCost = dailyKg * i.pricePerKg;
    res.weeklyCost = weeklyKg * i.pricePerKg;
  }
  return res;
}

/**
 * Tabel rasio pemberian pakan berdasarkan bobot ikan dari RSNI3 6484.6
 * (produksi lele sistem bioflok). Dipakai sebagai SARAN awal yang dapat diubah.
 */
export const FEEDING_RATE_TABLE: { minG: number; maxG: number | null; pct: number }[] = [
  { minG: 0, maxG: 5, pct: 5 },
  { minG: 5, maxG: 10, pct: 4 },
  { minG: 10, maxG: 35, pct: 3 },
  { minG: 35, maxG: 50, pct: 2.5 },
  { minG: 50, maxG: 70, pct: 2.2 },
  { minG: 70, maxG: null, pct: 2 },
];

export function suggestedFeedingRate(avgWeightG: number): number {
  const w = Math.max(0, avgWeightG || 0);
  const row = FEEDING_RATE_TABLE.find((r) => w <= (r.maxG ?? Infinity));
  return row?.pct ?? 2;
}

// ------------------------------------------------------------ D. Estimasi panen

export interface HarvestEstimateInput {
  seedCount: number;
  /** tingkat kelangsungan hidup, % */
  survivalPct: number;
  /** target berat panen per ekor, gram */
  targetWeightG: number;
}

export interface HarvestEstimateResult {
  fishCount: number;
  biomassG: number;
  biomassKg: number;
  /** jumlah ekor per kg pada ukuran target */
  fishPerKg?: number;
}

export function harvestEstimate(i: HarvestEstimateInput): HarvestEstimateResult {
  const sr = Math.min(100, Math.max(0, i.survivalPct || 0));
  const fishCount = Math.round(Math.max(0, i.seedCount || 0) * sr / 100);
  const biomassG = fishCount * Math.max(0, i.targetWeightG || 0);
  return {
    fishCount,
    biomassG,
    biomassKg: biomassG / 1000,
    fishPerKg: i.targetWeightG > 0 ? 1000 / i.targetWeightG : undefined,
  };
}

// ------------------------------------------------------------ E. Modal awal

export interface CapitalItem {
  label: string;
  amount: number;
  kind: 'investasi' | 'operasional';
}

export interface CapitalResult {
  investment: number;
  operational: number;
  total: number;
}

export function capitalNeed(items: CapitalItem[]): CapitalResult {
  let investment = 0;
  let operational = 0;
  for (const it of items) {
    const a = Math.max(0, it.amount || 0);
    if (it.kind === 'investasi') investment += a;
    else operational += a;
  }
  return { investment, operational, total: investment + operational };
}

// ------------------------------------------------------------ F. Keuntungan

export interface ProfitInput {
  productionCost: number;
  harvestKg: number;
  pricePerKg: number;
  extraCost?: number;
}

export interface ProfitResult {
  revenue: number;
  totalCost: number;
  profit: number;
  /** margin keuntungan terhadap omzet, % (undefined bila omzet 0) */
  marginPct?: number;
  /** harga jual minimum per kg agar tidak rugi */
  breakEvenPricePerKg?: number;
}

/**
 * Omzet = berat panen × harga per kg
 * Total biaya = biaya produksi + biaya tambahan
 * Keuntungan = omzet − total biaya
 * Margin = keuntungan ÷ omzet × 100%
 * Harga impas per kg = total biaya ÷ berat panen
 */
export function profit(i: ProfitInput): ProfitResult {
  const revenue = Math.max(0, i.harvestKg || 0) * Math.max(0, i.pricePerKg || 0);
  const totalCost = Math.max(0, i.productionCost || 0) + Math.max(0, i.extraCost || 0);
  const p = revenue - totalCost;
  return {
    revenue,
    totalCost,
    profit: p,
    marginPct: revenue > 0 ? (p / revenue) * 100 : undefined,
    breakEvenPricePerKg: i.harvestKg > 0 ? totalCost / i.harvestKg : undefined,
  };
}

// ------------------------------------------------------------ G. FCR

export interface FcrInput {
  totalFeedKg: number;
  initialBiomassKg: number;
  finalBiomassKg: number;
}

export interface FcrResult {
  biomassGainKg: number;
  /** undefined bila pertambahan biomassa ≤ 0 */
  fcr?: number;
}

/** FCR = total pakan (kg) ÷ (biomassa akhir − biomassa awal) (kg) */
export function fcr(i: FcrInput): FcrResult {
  const gain = (i.finalBiomassKg || 0) - (i.initialBiomassKg || 0);
  return { biomassGainKg: gain, fcr: gain > 0 && i.totalFeedKg >= 0 ? i.totalFeedKg / gain : undefined };
}

export function biomassKg(count: number, avgWeightG: number): number {
  return Math.max(0, count || 0) * Math.max(0, avgWeightG || 0) / 1000;
}

// ------------------------------------------------------------ H. Survival rate

/** SR = jumlah ikan hidup/dipanen ÷ jumlah tebar awal × 100% */
export function survivalRate(initialCount: number, aliveCount: number): number | undefined {
  if (!(initialCount > 0) || aliveCount < 0) return undefined;
  return (aliveCount / initialCount) * 100;
}

// ------------------------------------------------------------ Sampling

export interface SamplingStats {
  avgWeightG: number;
  /** perubahan berat rata-rata dari sampling sebelumnya (g) */
  gainG?: number;
  /** persentase pertumbuhan berat terhadap sampling sebelumnya */
  gainPct?: number;
  /** pertambahan berat harian (g/hari) */
  dailyGainG?: number;
  biomassKg?: number;
}

export function samplingStats(
  current: { sampleCount: number; sampleWeightG: number; populationEst?: number; date: string },
  previous?: { sampleCount: number; sampleWeightG: number; date: string },
  daysBetweenFn?: (a: string, b: string) => number,
): SamplingStats {
  const avg = current.sampleCount > 0 ? current.sampleWeightG / current.sampleCount : 0;
  const res: SamplingStats = { avgWeightG: avg };
  if (current.populationEst !== undefined && current.populationEst >= 0) {
    res.biomassKg = biomassKg(current.populationEst, avg);
  }
  if (previous && previous.sampleCount > 0) {
    const prevAvg = previous.sampleWeightG / previous.sampleCount;
    res.gainG = avg - prevAvg;
    res.gainPct = prevAvg > 0 ? ((avg - prevAvg) / prevAvg) * 100 : undefined;
    if (daysBetweenFn) {
      const d = daysBetweenFn(previous.date, current.date);
      if (d > 0) res.dailyGainG = (avg - prevAvg) / d;
    }
  }
  return res;
}

/** Persentase kematian terhadap jumlah tebar awal. */
export function mortalityPct(totalDead: number, initialCount: number): number | undefined {
  if (!(initialCount > 0)) return undefined;
  return (Math.max(0, totalDead) / initialCount) * 100;
}
