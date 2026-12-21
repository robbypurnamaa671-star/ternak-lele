import { describe, expect, it } from 'vitest';
import {
  biomassKg,
  capitalNeed,
  fcr,
  feedNeed,
  harvestEstimate,
  mortalityPct,
  pondVolume,
  profit,
  samplingStats,
  seedNeed,
  suggestedFeedingRate,
  survivalRate,
} from '../src/calculators/formulas';
import { daysBetween } from '../src/utils/dates';
import { formatRupiah, formatNumber, parseNumber } from '../src/utils/format';

describe('volume kolam', () => {
  it('persegi panjang 3 × 2 × 0,8 m = 4,8 m³ = 4.800 L', () => {
    const r = pondVolume({ shape: 'persegi', length: 3, width: 2, waterHeight: 0.8 });
    expect(r.volumeM3).toBeCloseTo(4.8, 6);
    expect(r.volumeL).toBeCloseTo(4800, 3);
    expect(r.surfaceAreaM2).toBeCloseTo(6, 6);
  });
  it('bulat diameter 2 m, air 1 m = π m³', () => {
    const r = pondVolume({ shape: 'bulat', diameter: 2, waterHeight: 1 });
    expect(r.volumeM3).toBeCloseTo(Math.PI, 6);
  });
  it('trapesium dengan atas = bawah sama dengan persegi', () => {
    const r = pondVolume({ shape: 'trapesium', length: 4, width: 3, bottomLength: 4, bottomWidth: 3, waterHeight: 1 });
    expect(r.volumeM3).toBeCloseTo(12, 6);
  });
  it('trapesium dinding miring (prismoida) 10×6 atas, 8×4 bawah, 1 m', () => {
    // t/6 × (60 + 32 + 4 × 9 × 5) = (60 + 32 + 180) / 6 = 45,333…
    const r = pondVolume({ shape: 'trapesium', length: 10, width: 6, bottomLength: 8, bottomWidth: 4, waterHeight: 1 });
    expect(r.volumeM3).toBeCloseTo(272 / 6, 6);
  });
  it('input negatif atau kosong tidak menghasilkan volume negatif', () => {
    expect(pondVolume({ shape: 'persegi', length: -3, width: 2, waterHeight: 1 }).volumeM3).toBe(0);
    expect(pondVolume({ shape: 'persegi', waterHeight: 1 }).volumeM3).toBe(0);
  });
});

describe('kebutuhan benih', () => {
  it('4,8 m³ × 250 ekor/m³ = 1.200 ekor', () => {
    expect(seedNeed({ volumeM3: 4.8, targetDensity: 250 }).estimatedSeeds).toBe(1200);
  });
  it('menghitung kepadatan aktual dan peringatan', () => {
    const r = seedNeed({ volumeM3: 4, targetDensity: 250, manualCount: 1500 });
    expect(r.actualDensity).toBe(375);
    expect(r.exceedsTarget).toBe(true);
    expect(r.percentOfTarget).toBe(150);
    const ok = seedNeed({ volumeM3: 4, targetDensity: 250, manualCount: 800 });
    expect(ok.exceedsTarget).toBe(false);
  });
});

describe('kebutuhan pakan', () => {
  it('1.000 ekor × 50 g × 3% / 3 kali', () => {
    const r = feedNeed({ fishCount: 1000, avgWeightG: 50, feedingRatePct: 3, frequency: 3, pricePerKg: 12000 });
    expect(r.biomassKg).toBe(50);
    expect(r.dailyKg).toBeCloseTo(1.5, 6);
    expect(r.perFeedingKg).toBeCloseTo(0.5, 6);
    expect(r.weeklyKg).toBeCloseTo(10.5, 6);
    expect(r.dailyCost).toBeCloseTo(18000, 6);
    expect(r.weeklyCost).toBeCloseTo(126000, 6);
  });
  it('saran persentase pakan sesuai tabel bobot', () => {
    expect(suggestedFeedingRate(3)).toBe(5);
    expect(suggestedFeedingRate(8)).toBe(4);
    expect(suggestedFeedingRate(20)).toBe(3);
    expect(suggestedFeedingRate(40)).toBe(2.5);
    expect(suggestedFeedingRate(60)).toBe(2.2);
    expect(suggestedFeedingRate(120)).toBe(2);
  });
});

describe('estimasi panen', () => {
  it('2.000 benih, SR 80%, target 125 g', () => {
    const r = harvestEstimate({ seedCount: 2000, survivalPct: 80, targetWeightG: 125 });
    expect(r.fishCount).toBe(1600);
    expect(r.biomassKg).toBe(200);
    expect(r.fishPerKg).toBe(8);
  });
  it('SR di atas 100% dibatasi', () => {
    expect(harvestEstimate({ seedCount: 100, survivalPct: 150, targetWeightG: 100 }).fishCount).toBe(100);
  });
});

describe('modal awal', () => {
  it('memisahkan investasi dan operasional', () => {
    const r = capitalNeed([
      { label: 'Kolam', amount: 1_500_000, kind: 'investasi' },
      { label: 'Benih', amount: 400_000, kind: 'operasional' },
      { label: 'Pakan', amount: 2_000_000, kind: 'operasional' },
    ]);
    expect(r.investment).toBe(1_500_000);
    expect(r.operational).toBe(2_400_000);
    expect(r.total).toBe(3_900_000);
  });
});

describe('keuntungan', () => {
  it('omzet, laba, margin, harga impas', () => {
    const r = profit({ productionCost: 3_000_000, harvestKg: 200, pricePerKg: 20_000, extraCost: 200_000 });
    expect(r.revenue).toBe(4_000_000);
    expect(r.totalCost).toBe(3_200_000);
    expect(r.profit).toBe(800_000);
    expect(r.marginPct).toBe(20);
    expect(r.breakEvenPricePerKg).toBe(16_000);
  });
  it('rugi menghasilkan laba negatif', () => {
    const r = profit({ productionCost: 5_000_000, harvestKg: 200, pricePerKg: 20_000 });
    expect(r.profit).toBe(-1_000_000);
    expect(r.marginPct).toBe(-25);
  });
  it('tanpa panen tidak ada margin atau harga impas', () => {
    const r = profit({ productionCost: 100, harvestKg: 0, pricePerKg: 20_000 });
    expect(r.marginPct).toBeUndefined();
    expect(r.breakEvenPricePerKg).toBeUndefined();
  });
});

describe('FCR', () => {
  it('pakan 180 kg, biomassa 10 → 160 kg = FCR 1,2', () => {
    const r = fcr({ totalFeedKg: 180, initialBiomassKg: 10, finalBiomassKg: 160 });
    expect(r.biomassGainKg).toBe(150);
    expect(r.fcr).toBeCloseTo(1.2, 6);
  });
  it('tidak ada pertambahan biomassa = FCR tidak terdefinisi', () => {
    expect(fcr({ totalFeedKg: 10, initialBiomassKg: 20, finalBiomassKg: 20 }).fcr).toBeUndefined();
  });
  it('biomassa dari jumlah × berat', () => {
    expect(biomassKg(2000, 5)).toBe(10);
  });
});

describe('survival rate dan kematian', () => {
  it('SR = hidup ÷ awal × 100', () => {
    expect(survivalRate(2000, 1700)).toBe(85);
    expect(survivalRate(0, 10)).toBeUndefined();
  });
  it('persentase kematian', () => {
    expect(mortalityPct(150, 3000)).toBe(5);
    expect(mortalityPct(10, 0)).toBeUndefined();
  });
});

describe('sampling', () => {
  it('rata-rata, pertambahan, persen, harian, biomassa', () => {
    const r = samplingStats(
      { sampleCount: 20, sampleWeightG: 1000, populationEst: 1800, date: '2026-02-11' },
      { sampleCount: 20, sampleWeightG: 600, date: '2026-02-01' },
      daysBetween,
    );
    expect(r.avgWeightG).toBe(50);
    expect(r.gainG).toBe(20);
    expect(r.gainPct).toBeCloseTo(66.6667, 3);
    expect(r.dailyGainG).toBe(2);
    expect(r.biomassKg).toBe(90);
  });
});

describe('format angka Indonesia', () => {
  it('Rupiah dan angka', () => {
    expect(formatRupiah(1250000)).toBe('Rp1.250.000');
    expect(formatRupiah(-5000)).toBe('−Rp5.000');
    expect(formatNumber(1234.5)).toBe('1.234,5');
  });
  it('membaca input pengguna', () => {
    expect(parseNumber('1.250.000')).toBe(1250000);
    expect(parseNumber('12.500')).toBe(12500);
    expect(parseNumber('1,5')).toBe(1.5);
    expect(parseNumber('2.5')).toBe(2.5);
    expect(parseNumber('1.250,75')).toBe(1250.75);
    expect(parseNumber('')).toBeUndefined();
    expect(parseNumber('abc')).toBeUndefined();
    expect(parseNumber('Rp 20.000')).toBe(20000);
  });
});
