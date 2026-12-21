import { db } from '../db/db';
import type { JournalEntry } from '../models/types';
import { isValidISODate } from '../utils/dates';
import { optionalText, requireText, stamp, touch, ValidationError } from './base';
import { deletePhotos, MAX_PHOTOS_PER_ENTRY } from './photos';

export type JournalInput = Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>;

export async function saveJournal(input: JournalInput, id?: string): Promise<void> {
  if (!isValidISODate(input.date)) throw new ValidationError('Tanggal tidak valid.', 'date');
  if (input.photoIds.length > MAX_PHOTOS_PER_ENTRY) throw new ValidationError(`Maksimal ${MAX_PHOTOS_PER_ENTRY} foto per catatan.`);
  let pondId = input.pondId || undefined;
  if (input.cycleId) pondId = (await db.cycles.get(input.cycleId))?.pondId ?? pondId;
  const data = {
    date: input.date,
    pondId,
    cycleId: input.cycleId || undefined,
    title: requireText(input.title, 'Judul catatan', 'title', 100),
    body: optionalText(input.body, 10_000),
    category: input.category,
    photoIds: input.photoIds,
  };
  if (id) {
    const old = await db.journal.get(id);
    const removed = (old?.photoIds ?? []).filter((p) => !data.photoIds.includes(p));
    await db.journal.update(id, touch(data));
    await deletePhotos(removed);
  } else {
    await db.journal.add(stamp(data, 'jr_') as JournalEntry);
  }
}

export async function deleteJournal(id: string): Promise<void> {
  const j = await db.journal.get(id);
  if (!j) return;
  await db.transaction('rw', [db.journal, db.photos], async () => {
    await db.photos.bulkDelete(j.photoIds);
    await db.journal.delete(id);
  });
}
