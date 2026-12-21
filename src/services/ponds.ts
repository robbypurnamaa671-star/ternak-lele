import { db } from '../db/db';
import type { Pond } from '../models/types';
import { pondVolume } from '../calculators/formulas';
import { isValidISODate } from '../utils/dates';
import { optionalPositive, optionalText, requireText, stamp, touch, ValidationError } from './base';

export type PondInput = Omit<Pond, 'id' | 'createdAt' | 'updatedAt' | 'archived'>;

/** Volume liter dihitung dari ukuran, kecuali pengguna mengisi manual. */
export function computePondVolumeL(p: Pick<Pond, 'shape' | 'lengthM' | 'widthM' | 'diameterM' | 'waterHeightM' | 'depthM'>): number | undefined {
  const h = p.waterHeightM ?? p.depthM;
  if (!h) return undefined;
  const r =
    p.shape === 'bulat'
      ? pondVolume({ shape: 'bulat', diameter: p.diameterM, waterHeight: h })
      : pondVolume({ shape: 'persegi', length: p.lengthM, width: p.widthM, waterHeight: h });
  return r.volumeL > 0 ? Math.round(r.volumeL) : undefined;
}

function validate(input: PondInput): PondInput {
  const name = requireText(input.name, 'Nama kolam', 'name', 60);
  const lengthM = optionalPositive(input.lengthM, 'Panjang', 'lengthM', 1000);
  const widthM = optionalPositive(input.widthM, 'Lebar', 'widthM', 1000);
  const diameterM = optionalPositive(input.diameterM, 'Diameter', 'diameterM', 1000);
  const depthM = optionalPositive(input.depthM, 'Kedalaman', 'depthM', 20);
  const waterHeightM = optionalPositive(input.waterHeightM, 'Tinggi air', 'waterHeightM', 20);
  if (depthM !== undefined && waterHeightM !== undefined && waterHeightM > depthM) {
    throw new ValidationError('Tinggi air tidak boleh melebihi kedalaman kolam.', 'waterHeightM');
  }
  if (input.builtDate && !isValidISODate(input.builtDate)) throw new ValidationError('Tanggal pembuatan tidak valid.', 'builtDate');
  const base = { ...input, name, lengthM, widthM, diameterM, depthM, waterHeightM };
  let volumeL = input.volumeManual ? optionalPositive(input.volumeL, 'Volume air', 'volumeL', 100_000_000) : computePondVolumeL(base);
  if (volumeL !== undefined) volumeL = Math.round(volumeL);
  return {
    ...base,
    volumeL,
    plannedCapacity: optionalPositive(input.plannedCapacity, 'Kapasitas rencana', 'plannedCapacity', 10_000_000),
    location: optionalText(input.location, 120),
    notes: optionalText(input.notes),
    builtDate: input.builtDate || undefined,
  };
}

export async function createPond(input: PondInput): Promise<Pond> {
  const pond: Pond = { ...stamp(validate(input), 'pond_'), archived: false };
  await db.ponds.add(pond);
  return pond;
}

export async function updatePond(id: string, input: PondInput): Promise<void> {
  const v = validate(input);
  await db.ponds.update(id, touch(v));
}

export async function setPondArchived(id: string, archived: boolean): Promise<void> {
  await db.ponds.update(id, touch({ archived }));
}

/** Jumlah catatan yang ikut terhapus bila kolam dihapus (untuk konfirmasi). */
export async function pondDependents(id: string) {
  const cycles = await db.cycles.where('pondId').equals(id).count();
  const records =
    (await db.feedings.where('pondId').equals(id).count()) +
    (await db.water.where('pondId').equals(id).count()) +
    (await db.samplings.where('pondId').equals(id).count()) +
    (await db.mortality.where('pondId').equals(id).count()) +
    (await db.harvests.where('pondId').equals(id).count()) +
    (await db.stock.where('pondId').equals(id).count());
  return { cycles, records };
}

/**
 * Menghapus kolam beserta siklus dan catatan teknisnya dalam satu transaksi.
 * Transaksi keuangan TIDAK dihapus agar laporan keuangan tetap utuh; tautan
 * kolam/siklusnya dilepas. Aktivitas dan jurnal juga dilepas tautannya.
 */
export async function deletePond(id: string): Promise<void> {
  await db.transaction(
    'rw',
    [db.ponds, db.cycles, db.feedings, db.water, db.samplings, db.mortality, db.harvests, db.stock, db.expenses, db.incomes, db.activities, db.journal],
    async () => {
      const cycleIds = (await db.cycles.where('pondId').equals(id).primaryKeys()) as string[];
      for (const t of [db.feedings, db.water, db.samplings, db.mortality, db.harvests, db.stock]) {
        await t.where('pondId').equals(id).delete();
      }
      await db.cycles.bulkDelete(cycleIds);
      const unlink = { pondId: undefined, cycleId: undefined };
      await db.expenses.where('pondId').equals(id).modify(unlink);
      await db.incomes.where('pondId').equals(id).modify({ ...unlink, harvestId: undefined });
      await db.activities.where('pondId').equals(id).modify(unlink);
      await db.journal.where('pondId').equals(id).modify(unlink);
      await db.ponds.delete(id);
    },
  );
}
