/** Format angka dan mata uang gaya Indonesia (titik ribuan, koma desimal). */

const nfCache = new Map<number, Intl.NumberFormat>();

function nf(maxDecimals: number): Intl.NumberFormat {
  let f = nfCache.get(maxDecimals);
  if (!f) {
    f = new Intl.NumberFormat('id-ID', { maximumFractionDigits: maxDecimals });
    nfCache.set(maxDecimals, f);
  }
  return f;
}

export function formatNumber(n: number | null | undefined, maxDecimals = 2): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—';
  return nf(maxDecimals).format(n);
}

export function formatRupiah(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—';
  const abs = Math.round(Math.abs(n));
  return `${n < 0 ? '−' : ''}Rp${nf(0).format(abs)}`;
}

/** Ringkas untuk kartu statistik: Rp1,2 jt, Rp350 rb. */
export function formatRupiahShort(n: number): string {
  const abs = Math.abs(n);
  const sign = n < 0 ? '−' : '';
  if (abs >= 1e9) return `${sign}Rp${nf(1).format(abs / 1e9)} M`;
  if (abs >= 1e6) return `${sign}Rp${nf(1).format(abs / 1e6)} jt`;
  if (abs >= 1e4) return `${sign}Rp${nf(0).format(abs / 1e3)} rb`;
  return formatRupiah(n);
}

export function formatKg(kg: number | null | undefined, maxDecimals = 2): string {
  if (kg === null || kg === undefined || !Number.isFinite(kg)) return '—';
  if (Math.abs(kg) < 1 && kg !== 0) return `${formatNumber(kg * 1000, 0)} g`;
  return `${formatNumber(kg, maxDecimals)} kg`;
}

export function formatPercent(p: number | null | undefined, maxDecimals = 1): string {
  if (p === null || p === undefined || !Number.isFinite(p)) return '—';
  return `${formatNumber(p, maxDecimals)}%`;
}

export function formatEkor(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—';
  return `${formatNumber(Math.round(n), 0)} ekor`;
}

/**
 * Membaca angka yang diketik pengguna. Menerima "1.250,5", "1250.5", "1,5".
 * Mengembalikan undefined bila kosong atau tidak valid.
 */
export function parseNumber(input: string | number | null | undefined): number | undefined {
  if (input === null || input === undefined) return undefined;
  if (typeof input === 'number') return Number.isFinite(input) ? input : undefined;
  let s = input.trim().replace(/\s/g, '').replace(/^Rp/i, '');
  if (!s) return undefined;
  const hasComma = s.includes(',');
  const dots = (s.match(/\./g) ?? []).length;
  if (hasComma) {
    // Format Indonesia: titik = ribuan, koma = desimal.
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (dots > 1 || /^\d{1,3}(\.\d{3})+$/.test(s)) {
    // "1.250.000" atau "12.500" dianggap pemisah ribuan.
    s = s.replace(/\./g, '');
  }
  if (!/^-?\d*\.?\d+$/.test(s) && !/^-?\d+\.?$/.test(s)) return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
}

/** Nilai awal untuk input teks dari angka (format Indonesia tanpa pemisah ribuan). */
export function numToInput(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '';
  return String(n).replace('.', ',');
}

/** Angka dengan pemisah ribuan untuk input uang. */
export function moneyToInput(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '';
  return nf(0).format(Math.round(n));
}

/** Volume air sesuai satuan pilihan pengguna (liter atau m³). */
export function formatVolume(liters: number | null | undefined, unit: 'liter' | 'm3'): string {
  if (liters === null || liters === undefined || !Number.isFinite(liters)) return '—';
  return unit === 'm3' ? `${formatNumber(liters / 1000, 2)} m³` : `${formatNumber(liters, 0)} L`;
}
