import type { ISODate } from '../models/types';

const pad = (n: number) => String(n).padStart(2, '0');

export function toISODate(d: Date): ISODate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function today(): ISODate {
  return toISODate(new Date());
}

export function nowTime(): string {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Membaca "YYYY-MM-DD" sebagai tanggal lokal (bukan UTC). */
export function parseISODate(s: ISODate): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function isValidISODate(s: unknown): s is ISODate {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  return toISODate(parseISODate(s)) === s;
}

export function isValidTime(s: unknown): s is string {
  return typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
}

export function addDays(s: ISODate, days: number): ISODate {
  const d = parseISODate(s);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

/** Selisih hari kalender (b - a). */
export function daysBetween(a: ISODate, b: ISODate): number {
  const ms = parseISODate(b).getTime() - parseISODate(a).getTime();
  return Math.round(ms / 86400000);
}

export function startOfWeek(s: ISODate): ISODate {
  const d = parseISODate(s);
  const day = (d.getDay() + 6) % 7; // Senin = 0
  d.setDate(d.getDate() - day);
  return toISODate(d);
}

export function monthKey(s: ISODate): string {
  return s.slice(0, 7);
}

export const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const DAYS_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export function formatDate(s: ISODate | null | undefined, opts: { weekday?: boolean; short?: boolean } = {}): string {
  if (!s) return '—';
  const d = parseISODate(s);
  const month = opts.short ? MONTHS_SHORT[d.getMonth()] : MONTHS[d.getMonth()];
  const base = `${d.getDate()} ${month} ${d.getFullYear()}`;
  return opts.weekday ? `${DAYS[d.getDay()]}, ${base}` : base;
}

export function formatDateShort(s: ISODate): string {
  const d = parseISODate(s);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}

export function relativeDay(s: ISODate): string {
  const diff = daysBetween(today(), s);
  if (diff === 0) return 'Hari ini';
  if (diff === 1) return 'Besok';
  if (diff === -1) return 'Kemarin';
  if (diff > 1 && diff < 7) return `${diff} hari lagi`;
  if (diff < -1 && diff > -7) return `${-diff} hari lalu`;
  return formatDate(s, { short: true });
}

export function formatTimestamp(ms: number): string {
  const d = new Date(ms);
  return `${formatDate(toISODate(d), { short: true })}, ${pad(d.getHours())}.${pad(d.getMinutes())}`;
}

export function greeting(now = new Date()): string {
  const h = now.getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
}

/** Indeks harian agar konten "hari ini" berganti tiap hari tetapi stabil dalam sehari. */
export function dayIndex(now = new Date()): number {
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now.getTime() - start.getTime()) / 86400000) + now.getFullYear() * 400;
}
