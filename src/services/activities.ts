import { db } from '../db/db';
import type { FarmingActivity } from '../models/types';
import { addDays, daysBetween, isValidISODate, isValidTime, today } from '../utils/dates';
import { optionalText, requireText, stamp, touch, ValidationError } from './base';
import { cancelActivityReminders, syncActivityReminders } from './notifications';

export type ActivityInput = Omit<FarmingActivity, 'id' | 'createdAt' | 'updatedAt' | 'doneDates' | 'skippedDates' | 'notificationBase'>;

/** Satu kemunculan aktivitas pada tanggal tertentu. */
export interface Occurrence {
  activity: FarmingActivity;
  date: string;
  done: boolean;
}

/** Apakah aktivitas terjadi pada tanggal tertentu. */
export function occursOn(a: FarmingActivity, date: string): boolean {
  if (date < a.date) return false;
  if (a.repeatUntil && date > a.repeatUntil) return false;
  if (a.skippedDates.includes(date)) return false;
  if (!a.repeatEveryDays) return date === a.date;
  return daysBetween(a.date, date) % a.repeatEveryDays === 0;
}

/** Semua kemunculan dalam rentang [from, to] (inklusif). */
export function occurrencesBetween(activities: FarmingActivity[], from: string, to: string): Occurrence[] {
  const out: Occurrence[] = [];
  for (const a of activities) {
    if (a.date > to) continue;
    if (!a.repeatEveryDays) {
      if (a.date >= from && a.date <= to && !a.skippedDates.includes(a.date)) out.push({ activity: a, date: a.date, done: a.doneDates.includes(a.date) });
      continue;
    }
    // Lompat langsung ke kemunculan pertama ≥ from.
    let start = a.date;
    if (start < from) {
      const diff = daysBetween(a.date, from);
      const k = Math.ceil(diff / a.repeatEveryDays);
      start = addDays(a.date, k * a.repeatEveryDays);
    }
    for (let d = start; d <= to; d = addDays(d, a.repeatEveryDays)) {
      if (a.repeatUntil && d > a.repeatUntil) break;
      if (a.skippedDates.includes(d)) continue;
      out.push({ activity: a, date: d, done: a.doneDates.includes(d) });
    }
  }
  return out.sort((x, y) => x.date.localeCompare(y.date) || (x.activity.time || '99').localeCompare(y.activity.time || '99'));
}

/** Kemunculan yang terlewat (belum selesai) dalam `days` hari terakhir sebelum hari ini. */
export function overdueOccurrences(activities: FarmingActivity[], days = 7, now = today()): Occurrence[] {
  return occurrencesBetween(activities, addDays(now, -days), addDays(now, -1)).filter((o) => !o.done);
}

function validate(input: ActivityInput) {
  if (!isValidISODate(input.date)) throw new ValidationError('Tanggal tidak valid.', 'date');
  if (input.time && !isValidTime(input.time)) throw new ValidationError('Waktu tidak valid.', 'time');
  if (input.repeatUntil) {
    if (!isValidISODate(input.repeatUntil)) throw new ValidationError('Tanggal akhir pengulangan tidak valid.', 'repeatUntil');
    if (input.repeatUntil < input.date) throw new ValidationError('Tanggal akhir pengulangan tidak boleh sebelum tanggal mulai.', 'repeatUntil');
  }
  if (input.reminder && !input.time) throw new ValidationError('Isi jam untuk mengaktifkan pengingat.', 'time');
  return {
    title: requireText(input.title, 'Judul aktivitas', 'title', 80),
    type: input.type,
    pondId: input.pondId || undefined,
    cycleId: input.cycleId || undefined,
    date: input.date,
    time: input.time || undefined,
    repeatEveryDays: Math.max(0, Math.min(365, Math.round(input.repeatEveryDays || 0))),
    repeatUntil: input.repeatEveryDays ? input.repeatUntil || undefined : undefined,
    reminder: !!input.reminder,
    notes: optionalText(input.notes, 500),
  };
}

/** Dasar id notifikasi: kelipatan 100 agar tiap kemunculan punya id unik. */
function newNotificationBase(): number {
  return (Math.floor(Math.random() * 20_000_000) + 1) * 100;
}

export async function saveActivity(input: ActivityInput, id?: string): Promise<FarmingActivity> {
  const v = validate(input);
  let saved: FarmingActivity;
  if (id) {
    const old = await db.activities.get(id);
    if (!old) throw new ValidationError('Aktivitas tidak ditemukan.');
    saved = { ...old, ...touch(v) };
    await db.activities.put(saved);
  } else {
    saved = { ...stamp(v, 'act_'), doneDates: [], skippedDates: [], notificationBase: newNotificationBase() } as FarmingActivity;
    await db.activities.add(saved);
  }
  await syncActivityReminders(saved).catch(() => undefined);
  return saved;
}

export async function toggleOccurrence(id: string, date: string, done: boolean): Promise<void> {
  const a = await db.activities.get(id);
  if (!a) return;
  const set = new Set(a.doneDates);
  if (done) set.add(date);
  else set.delete(date);
  // Simpan hanya 400 tanggal terakhir agar data tidak membengkak.
  const doneDates = [...set].sort().slice(-400);
  const next = { ...a, doneDates, updatedAt: Date.now() };
  await db.activities.put(next);
  await syncActivityReminders(next).catch(() => undefined);
}

/** Menghapus satu kemunculan dari seri berulang, atau seluruh aktivitas. */
export async function deleteActivity(id: string, onlyDate?: string): Promise<void> {
  const a = await db.activities.get(id);
  if (!a) return;
  if (onlyDate && a.repeatEveryDays) {
    const next = { ...a, skippedDates: [...new Set([...a.skippedDates, onlyDate])].sort().slice(-400), updatedAt: Date.now() };
    await db.activities.put(next);
    await syncActivityReminders(next).catch(() => undefined);
    return;
  }
  await cancelActivityReminders(a).catch(() => undefined);
  await db.activities.delete(id);
}
