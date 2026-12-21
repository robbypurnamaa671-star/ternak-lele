import { db } from '../db/db';
import type { FeedingRecord, FeedType, FishMortalityRecord, GrowthSamplingRecord, WaterQualityRecord } from '../models/types';
import { isValidISODate, isValidTime } from '../utils/dates';
import { optionalPositive, optionalText, requireInt, requirePositive, requireText, stamp, touch, ValidationError } from './base';

async function cycleOrThrow(cycleId: string) {
  const c = cycleId ? await db.cycles.get(cycleId) : undefined;
  if (!c) throw new ValidationError('Pilih siklus budidaya.', 'cycleId');
  return c;
}

function checkDate(date: string) {
  if (!isValidISODate(date)) throw new ValidationError('Tanggal tidak valid.', 'date');
}

function checkTime(time: string) {
  if (time && !isValidTime(time)) throw new ValidationError('Waktu tidak valid (format JJ:MM).', 'time');
}

// ------------------------------------------------------------ Jenis pakan

export type FeedTypeInput = Omit<FeedType, 'id' | 'createdAt' | 'updatedAt' | 'archived'>;

export async function saveFeedType(input: FeedTypeInput, id?: string): Promise<string> {
  const data = {
    name: requireText(input.name, 'Nama pakan', 'name', 60),
    kind: input.kind,
    brand: optionalText(input.brand, 60),
    pelletSize: optionalText(input.pelletSize, 30),
    proteinPct: optionalPositive(input.proteinPct, 'Protein', 'proteinPct', 100),
    pricePerKg: optionalPositive(input.pricePerKg, 'Harga per kg', 'pricePerKg', 10_000_000),
  };
  if (id) {
    await db.feedTypes.update(id, touch(data));
    return id;
  }
  const ft = { ...stamp(data, 'ft_'), archived: false } as FeedType;
  await db.feedTypes.add(ft);
  return ft.id;
}

export async function setFeedTypeArchived(id: string, archived: boolean) {
  await db.feedTypes.update(id, touch({ archived }));
}

/** Jenis pakan hanya dihapus bila belum dipakai; jika sudah, diarsipkan. */
export async function deleteFeedType(id: string): Promise<'deleted' | 'archived'> {
  const used = await db.feedings.filter((f) => f.feedTypeId === id).count();
  if (used > 0) {
    await setFeedTypeArchived(id, true);
    return 'archived';
  }
  await db.feedTypes.delete(id);
  return 'deleted';
}

// ------------------------------------------------------------ Pemberian pakan

export type FeedingInput = Omit<FeedingRecord, 'id' | 'createdAt' | 'updatedAt' | 'pondId'>;

export async function saveFeeding(input: FeedingInput, id?: string): Promise<void> {
  const c = await cycleOrThrow(input.cycleId);
  checkDate(input.date);
  checkTime(input.time);
  const data = {
    cycleId: c.id,
    pondId: c.pondId,
    date: input.date,
    time: input.time || '',
    feedTypeId: input.feedTypeId || undefined,
    feedName: requireText(input.feedName, 'Jenis pakan', 'feedName', 60),
    brand: optionalText(input.brand, 60),
    pelletSize: optionalText(input.pelletSize, 30),
    amountKg: requirePositive(input.amountKg, 'Jumlah pakan', 'amountKg', { max: 10_000 }),
    fishCountEst: optionalPositive(input.fishCountEst, 'Estimasi jumlah ikan', 'fishCountEst', 10_000_000),
    pricePerKg: optionalPositive(input.pricePerKg, 'Harga pakan', 'pricePerKg', 10_000_000),
    notes: optionalText(input.notes, 500),
  };
  if (id) await db.feedings.update(id, touch(data));
  else await db.feedings.add(stamp(data, 'fd_') as FeedingRecord);
}

// ------------------------------------------------------------ Kualitas air

export type WaterInput = Omit<WaterQualityRecord, 'id' | 'createdAt' | 'updatedAt'>;

export async function saveWater(input: WaterInput, id?: string): Promise<void> {
  if (!input.pondId || !(await db.ponds.get(input.pondId))) throw new ValidationError('Pilih kolam.', 'pondId');
  checkDate(input.date);
  checkTime(input.time);
  const ph = input.ph;
  if (ph !== undefined && (ph < 0 || ph > 14)) throw new ValidationError('pH harus di antara 0 dan 14.', 'ph');
  const t = input.temperatureC;
  if (t !== undefined && (t < 0 || t > 45)) throw new ValidationError('Suhu air tidak wajar (0–45 °C).', 'temperatureC');
  const data = {
    pondId: input.pondId,
    cycleId: input.cycleId || undefined,
    date: input.date,
    time: input.time || '',
    temperatureC: t,
    ph,
    doMgL: optionalPositive(input.doMgL, 'Oksigen terlarut', 'doMgL', 30),
    ammoniaMgL: optionalPositive(input.ammoniaMgL, 'Amonia', 'ammoniaMgL', 100),
    nitriteMgL: optionalPositive(input.nitriteMgL, 'Nitrit', 'nitriteMgL', 100),
    color: input.color,
    smell: input.smell,
    condition: input.condition,
    notes: optionalText(input.notes, 1000),
  };
  const hasAny =
    [data.temperatureC, data.ph, data.doMgL, data.ammoniaMgL, data.nitriteMgL].some((v) => v !== undefined) ||
    !!data.color || !!data.smell || !!data.condition || !!data.notes;
  if (!hasAny) throw new ValidationError('Isi minimal satu hasil ukur atau pengamatan.');
  if (id) await db.water.update(id, touch(data));
  else await db.water.add(stamp(data, 'wq_') as WaterQualityRecord);
}

// ------------------------------------------------------------ Sampling

export type SamplingInput = Omit<GrowthSamplingRecord, 'id' | 'createdAt' | 'updatedAt' | 'pondId'>;

export async function saveSampling(input: SamplingInput, id?: string): Promise<void> {
  const c = await cycleOrThrow(input.cycleId);
  checkDate(input.date);
  const data = {
    cycleId: c.id,
    pondId: c.pondId,
    date: input.date,
    sampleCount: requireInt(input.sampleCount, 'Jumlah sampel', 'sampleCount', { max: 100_000 }),
    sampleWeightG: requirePositive(input.sampleWeightG, 'Total berat sampel', 'sampleWeightG', { max: 10_000_000 }),
    populationEst: input.populationEst === undefined ? undefined : requireInt(input.populationEst, 'Perkiraan populasi', 'populationEst', { allowZero: true, max: 10_000_000 }),
    notes: optionalText(input.notes, 1000),
  };
  if (id) await db.samplings.update(id, touch(data));
  else await db.samplings.add(stamp(data, 'smp_') as GrowthSamplingRecord);
}

// ------------------------------------------------------------ Kematian

export type MortalityInput = Omit<FishMortalityRecord, 'id' | 'createdAt' | 'updatedAt' | 'pondId'>;

export async function saveMortality(input: MortalityInput, id?: string): Promise<void> {
  const c = await cycleOrThrow(input.cycleId);
  checkDate(input.date);
  const data = {
    cycleId: c.id,
    pondId: c.pondId,
    date: input.date,
    count: requireInt(input.count, 'Jumlah ikan mati', 'count', { max: 10_000_000 }),
    symptoms: optionalText(input.symptoms, 500),
    behavior: optionalText(input.behavior, 500),
    waterCondition: optionalText(input.waterCondition, 500),
    suspectedCause: optionalText(input.suspectedCause, 500),
    action: optionalText(input.action, 500),
    notes: optionalText(input.notes, 1000),
  };
  if (id) await db.mortality.update(id, touch(data));
  else await db.mortality.add(stamp(data, 'mrt_') as FishMortalityRecord);
}

/** Penghapusan generik untuk catatan sederhana. */
export async function deleteRecord(table: 'feedings' | 'water' | 'samplings' | 'mortality' | 'stock', id: string) {
  await db.table(table).delete(id);
}
