import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../src/db/db';
import { createPond } from '../src/services/ponds';
import { createCycle, deleteCycle } from '../src/services/cycles';
import { saveFeeding, saveMortality, saveSampling } from '../src/services/records';
import { DuplicateError, saveExpense, saveHarvest } from '../src/services/finance';
import { loadCycleData } from '../src/services/queries';
import { summarizeCycle } from '../src/services/analytics';
import { createBackup, parseBackup, restoreBackup, BackupError } from '../src/services/backup';
import { wipeAllData } from '../src/services/profile';
import { addDays, today } from '../src/utils/dates';

async function setup() {
  const pond = await createPond({ name: 'Kolam A', type: 'terpal', shape: 'persegi', lengthM: 4, widthM: 2, waterHeightM: 0.8, volumeManual: false, location: '', notes: '' });
  const cycle = await createCycle({
    name: 'Siklus uji',
    pondId: pond.id,
    speciesId: 'sangkuriang',
    startDate: addDays(today(), -30),
    seedCount: 1000,
    seedSize: '5-7 cm',
    seedWeightG: 2,
    seedPricePerFish: 200,
    seedSource: '',
    targetWeightG: 125,
    status: 'pemeliharaan',
    notes: '',
    recordSeedExpense: true,
  });
  return { pond, cycle };
}

describe('alur data siklus', () => {
  beforeEach(async () => {
    await wipeAllData();
  });

  it('menghitung ringkasan siklus dari catatan', async () => {
    const { pond, cycle } = await setup();
    expect(pond.volumeL).toBe(6400);
    await saveFeeding({ cycleId: cycle.id, date: today(), time: '07:00', feedName: 'Pelet', brand: '', pelletSize: '', amountKg: 10, pricePerKg: 12000, notes: '' });
    await saveMortality({ cycleId: cycle.id, date: today(), count: 50, symptoms: '', behavior: '', waterCondition: '', suspectedCause: '', action: '', notes: '' });
    await saveSampling({ cycleId: cycle.id, date: today(), sampleCount: 10, sampleWeightG: 200, notes: '' });
    await saveHarvest({ cycleId: cycle.id, date: today(), fishCount: 100, totalWeightKg: 2, pricePerKg: 25000, buyer: '', isFinal: false, notes: '', recordIncome: true });

    const d = await loadCycleData(cycle.id);
    const s = summarizeCycle(d!);
    expect(s.dead).toBe(50);
    expect(s.population).toBe(850); // 1000 − 50 mati − 100 dipanen
    expect(s.latestAvgWeightG).toBe(20);
    expect(s.totalFeedKg).toBe(10);
    expect(s.feedCostEstimate).toBe(120000);
    expect(s.expenseTotal).toBe(200000); // benih 1000 × Rp200 otomatis
    expect(s.incomeTotal).toBe(50000);
    expect(s.profit).toBe(-150000);
    expect(s.mortalityPct).toBeCloseTo(5);
    // status tidak berubah otomatis walau ada panen
    expect(d!.cycle.status).toBe('pemeliharaan');
  });

  it('mencegah transaksi ganda kecuali dikonfirmasi', async () => {
    const t = { date: today(), amount: 50000, category: 'listrik' as const, kind: 'operasional' as const, description: 'Listrik' };
    await saveExpense(t);
    await expect(saveExpense(t)).rejects.toBeInstanceOf(DuplicateError);
    await saveExpense(t, undefined, true);
    expect(await db.expenses.count()).toBe(2);
  });

  it('menghapus siklus beserta catatannya', async () => {
    const { cycle } = await setup();
    await saveFeeding({ cycleId: cycle.id, date: today(), time: '07:00', feedName: 'Pelet', brand: '', pelletSize: '', amountKg: 1, notes: '' });
    await deleteCycle(cycle.id, true);
    expect(await db.cycles.count()).toBe(0);
    expect(await db.feedings.count()).toBe(0);
    expect(await db.expenses.count()).toBe(0);
  });
});

describe('backup & restore', () => {
  beforeEach(async () => {
    await wipeAllData();
  });

  it('backup lalu restore mengembalikan data yang sama', async () => {
    const { cycle } = await setup();
    await saveFeeding({ cycleId: cycle.id, date: today(), time: '07:00', feedName: 'Pelet', brand: '', pelletSize: '', amountKg: 3, notes: '' });
    const json = JSON.stringify(await createBackup());
    await wipeAllData();
    expect(await db.cycles.count()).toBe(0);
    const { backup, summary } = parseBackup(json);
    expect(summary.warnings).toEqual([]);
    await restoreBackup(backup, 'replace');
    expect(await db.ponds.count()).toBe(1);
    expect(await db.cycles.count()).toBe(1);
    expect(await db.feedings.count()).toBe(1);
    expect(await db.expenses.count()).toBe(1);
    // gabung: tidak menggandakan catatan yang sudah ada
    await restoreBackup(backup, 'merge');
    expect(await db.feedings.count()).toBe(1);
  });

  it('menolak file yang bukan backup dan tidak mengubah data', async () => {
    await setup();
    expect(() => parseBackup('bukan json')).toThrow(BackupError);
    expect(() => parseBackup(JSON.stringify({ app: 'lain', format: 1, data: {} }))).toThrow(BackupError);
    expect(await db.ponds.count()).toBe(1);
  });

  it('melewati catatan rusak dan catatan tanpa siklus', () => {
    const { summary } = parseBackup(
      JSON.stringify({
        app: 'ternak-lele',
        format: 1,
        data: {
          ponds: [{ id: 'p1', name: 'A', type: 'terpal' }, { id: 5 }],
          cycles: [],
          feedings: [{ id: 'f1', cycleId: 'tidak-ada', pondId: 'p1', date: today(), amountKg: 1 }],
        },
      }),
    );
    expect(summary.counts.ponds).toBe(1);
    expect(summary.counts.feedings).toBe(0);
    expect(summary.warnings.length).toBe(2);
  });
});
