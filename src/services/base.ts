import type { BaseRecord } from '../models/types';
import { uid } from '../utils/id';

/** Kesalahan validasi dengan pesan yang ramah untuk ditampilkan ke pengguna. */
export class ValidationError extends Error {
  field?: string;
  constructor(message: string, field?: string) {
    super(message);
    this.field = field;
  }
}

export function stamp<T extends object>(data: T, prefix: string): T & BaseRecord {
  const now = Date.now();
  return { ...data, id: uid(prefix), createdAt: now, updatedAt: now };
}

export function touch<T extends object>(data: T): T & { updatedAt: number } {
  return { ...data, updatedAt: Date.now() };
}

export function requireText(v: string | undefined, label: string, field?: string, max = 120): string {
  const s = (v ?? '').trim();
  if (!s) throw new ValidationError(`${label} wajib diisi.`, field);
  if (s.length > max) throw new ValidationError(`${label} terlalu panjang (maksimal ${max} karakter).`, field);
  return s;
}

export function optionalText(v: string | undefined, max = 2000): string {
  return (v ?? '').trim().slice(0, max);
}

export function requirePositive(v: number | undefined, label: string, field?: string, opts: { allowZero?: boolean; max?: number } = {}): number {
  if (v === undefined || !Number.isFinite(v)) throw new ValidationError(`${label} wajib diisi dengan angka.`, field);
  if (opts.allowZero ? v < 0 : v <= 0) throw new ValidationError(`${label} harus ${opts.allowZero ? 'nol atau lebih' : 'lebih dari nol'}.`, field);
  if (opts.max !== undefined && v > opts.max) throw new ValidationError(`${label} terlalu besar (maksimal ${opts.max.toLocaleString('id-ID')}).`, field);
  return v;
}

export function optionalPositive(v: number | undefined, label: string, field?: string, max?: number): number | undefined {
  if (v === undefined) return undefined;
  if (!Number.isFinite(v) || v < 0) throw new ValidationError(`${label} tidak boleh negatif.`, field);
  if (max !== undefined && v > max) throw new ValidationError(`${label} terlalu besar (maksimal ${max.toLocaleString('id-ID')}).`, field);
  return v;
}

export function requireInt(v: number | undefined, label: string, field?: string, opts: { allowZero?: boolean; max?: number } = {}): number {
  const n = requirePositive(v, label, field, opts);
  if (!Number.isInteger(n)) throw new ValidationError(`${label} harus bilangan bulat (ekor).`, field);
  return n;
}
