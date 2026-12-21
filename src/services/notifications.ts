import { LocalNotifications } from '@capacitor/local-notifications';
import { db } from '../db/db';
import type { FarmingActivity } from '../models/types';
import { addDays, parseISODate, today } from '../utils/dates';
import { getSettings } from '../utils/settings';
import { isNative } from '../utils/platform';
import { labelOf, ACTIVITY_TYPES } from '../constants/options';

/**
 * Pengingat lokal Android melalui Capacitor. Tidak ada data yang keluar dari
 * perangkat. Alarm presisi (exact alarm) tidak diminta, jadi Android bisa
 * menunda pengingat beberapa menit demi menghemat baterai.
 *
 * Aktivitas berulang dijadwalkan sebagai notifikasi satu kali untuk beberapa
 * kemunculan ke depan (maks. MAX_PER_ACTIVITY), lalu dijadwal ulang setiap
 * aplikasi dibuka atau aktivitas diubah. Cara ini mendukung pola "setiap n
 * hari" dan melewati kemunculan yang sudah ditandai selesai.
 */

const CHANNEL_ID = 'pengingat-budidaya';
const MAX_PER_ACTIVITY = 14;
const LOOKAHEAD_DAYS = 45;
let channelReady = false;

export type PermissionState = 'granted' | 'denied' | 'prompt' | 'unsupported';

export async function notificationPermission(): Promise<PermissionState> {
  if (!isNative()) return 'unsupported';
  try {
    const p = await LocalNotifications.checkPermissions();
    if (p.display === 'granted') return 'granted';
    if (p.display === 'denied') return 'denied';
    return 'prompt';
  } catch {
    return 'unsupported';
  }
}

/** Izin hanya diminta saat pengguna menyalakan pengingat. */
export async function ensureNotificationPermission(): Promise<PermissionState> {
  const current = await notificationPermission();
  if (current !== 'prompt') return current;
  try {
    const p = await LocalNotifications.requestPermissions();
    return p.display === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}

async function ensureChannel() {
  if (channelReady || !isNative()) return;
  try {
    await LocalNotifications.createChannel({
      id: CHANNEL_ID,
      name: 'Pengingat budidaya',
      description: 'Pengingat aktivitas kolam yang Anda jadwalkan',
      importance: 4,
      visibility: 1,
    });
  } catch {
    /* kanal opsional di Android lama */
  }
  channelReady = true;
}

function at(date: string, time: string): Date {
  const d = parseISODate(date);
  const [h, m] = time.split(':').map(Number);
  d.setHours(h || 0, m || 0, 0, 0);
  return d;
}

/** Tanggal-tanggal kemunculan mendatang yang perlu dijadwalkan. */
export function upcomingReminderDates(a: FarmingActivity, nowMs = Date.now()): string[] {
  if (!a.reminder || !a.time) return [];
  const out: string[] = [];
  const start = today();
  const end = addDays(start, LOOKAHEAD_DAYS);
  const step = a.repeatEveryDays || 0;
  let d = a.date;
  if (step && d < start) {
    const diff = Math.round((parseISODate(start).getTime() - parseISODate(d).getTime()) / 86400000);
    d = addDays(d, Math.ceil(diff / step) * step);
  }
  while (d <= end && out.length < MAX_PER_ACTIVITY) {
    if (a.repeatUntil && d > a.repeatUntil) break;
    if (!a.doneDates.includes(d) && !a.skippedDates.includes(d) && at(d, a.time).getTime() > nowMs) out.push(d);
    if (!step) break;
    d = addDays(d, step);
  }
  return out;
}

function idsFor(a: FarmingActivity): { id: number }[] {
  return Array.from({ length: MAX_PER_ACTIVITY }, (_, i) => ({ id: a.notificationBase + i }));
}

export async function cancelActivityReminders(a: FarmingActivity): Promise<void> {
  if (!isNative()) return;
  try {
    await LocalNotifications.cancel({ notifications: idsFor(a) });
  } catch {
    /* tidak ada yang terjadwal */
  }
}

export async function syncActivityReminders(a: FarmingActivity): Promise<void> {
  if (!isNative()) return;
  await cancelActivityReminders(a);
  if (!getSettings().notificationsEnabled || !a.reminder) return;
  if ((await notificationPermission()) !== 'granted') return;
  const dates = upcomingReminderDates(a);
  if (!dates.length) return;
  await ensureChannel();
  const pond = a.pondId ? await db.ponds.get(a.pondId) : undefined;
  try {
    await LocalNotifications.schedule({
      notifications: dates.map((d, i) => ({
        id: a.notificationBase + i,
        title: `🐟 ${a.title}`,
        body: [labelOf(ACTIVITY_TYPES, a.type), pond?.name].filter(Boolean).join(' · ') || 'Waktunya aktivitas kolam.',
        schedule: { at: at(d, a.time!), allowWhileIdle: true },
        channelId: CHANNEL_ID,
        extra: { activityId: a.id, date: d },
      })),
    });
  } catch (e) {
    console.warn('Gagal menjadwalkan pengingat', e);
  }
}

/** Menjadwal ulang semua pengingat (saat aplikasi dibuka, setelah restore, atau pengaturan berubah). */
export async function rescheduleAllReminders(): Promise<number> {
  if (!isNative()) return 0;
  try {
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length) {
      await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
    }
  } catch {
    /* abaikan */
  }
  if (!getSettings().notificationsEnabled) return 0;
  if ((await notificationPermission()) !== 'granted') return 0;
  const list = await db.activities.filter((a) => a.reminder).toArray();
  let n = 0;
  for (const a of list) {
    if (upcomingReminderDates(a).length) {
      await syncActivityReminders(a);
      n++;
    }
  }
  return n;
}

export async function onNotificationTap(handler: (activityId: string | undefined, date: string | undefined) => void): Promise<() => void> {
  if (!isNative()) return () => undefined;
  const h = await LocalNotifications.addListener('localNotificationActionPerformed', (e) => {
    handler(e.notification.extra?.activityId as string | undefined, e.notification.extra?.date as string | undefined);
  });
  return () => void h.remove();
}
