/**
 * Rentang referensi kualitas air. Ini PANDUAN, bukan jaminan: kebutuhan bisa
 * berbeda menurut umur ikan, kepadatan, dan sistem budidaya. Pengguna dapat
 * memilih preset atau mengubah setiap batas di Profil > Pengaturan.
 *
 * Sumber:
 * - SNI 6484.3:2014 (ikan lele dumbo) – suhu 25–30 °C.
 * - RSNI3 6484.6 (produksi lele sistem bioflok) – suhu 25–30 °C, pH 6,5–8,
 *   oksigen terlarut > 2 mg/L, total amonia nitrogen (TAN) < 5 mg/L.
 * - Batas nitrit 0,06 mg/L dan oksigen ≥ 3 mg/L dikutip dalam literatur
 *   perikanan Indonesia (mis. Jurnal Sains Terapan KKP) dari PP 82/2001 dan
 *   Stickney (2005).
 */

export interface Range {
  min?: number;
  max?: number;
}

export interface WaterRanges {
  preset: 'konvensional' | 'bioflok' | 'kustom';
  temperatureC: Range;
  ph: Range;
  doMgL: Range;
  ammoniaMgL: Range;
  nitriteMgL: Range;
}

export const WATER_PRESETS: Record<'konvensional' | 'bioflok', WaterRanges> = {
  konvensional: {
    preset: 'konvensional',
    temperatureC: { min: 25, max: 30 },
    ph: { min: 6.5, max: 8.5 },
    doMgL: { min: 3 },
    ammoniaMgL: { max: 0.1 },
    nitriteMgL: { max: 0.06 },
  },
  bioflok: {
    preset: 'bioflok',
    temperatureC: { min: 25, max: 30 },
    ph: { min: 6.5, max: 8 },
    doMgL: { min: 2 },
    ammoniaMgL: { max: 5 },
    nitriteMgL: { max: 0.06 },
  },
};

export const DEFAULT_WATER_RANGES: WaterRanges = WATER_PRESETS.konvensional;

export type WaterParam = 'temperatureC' | 'ph' | 'doMgL' | 'ammoniaMgL' | 'nitriteMgL';

export const WATER_PARAMS: { key: WaterParam; label: string; unit: string; short: string; decimals: number; color: string; explain: string }[] = [
  {
    key: 'temperatureC',
    label: 'Suhu air',
    short: 'Suhu',
    unit: '°C',
    decimals: 1,
    color: '#E9A23B',
    explain: 'Suhu memengaruhi nafsu makan dan metabolisme. SNI 6484.3:2014 menyebut 25–30 °C. RSNI3 6484.6 menganjurkan pakan dikurangi menjadi ±80% bila suhu di bawah 24 °C.',
  },
  {
    key: 'ph',
    label: 'pH air',
    short: 'pH',
    unit: '',
    decimals: 1,
    color: '#3198B5',
    explain: 'pH menunjukkan tingkat asam-basa air. Panduan umum 6,5–8,5; RSNI3 6484.6 (bioflok) menyebut 6,5–8. pH cenderung turun pada pagi hari dan naik siang hari.',
  },
  {
    key: 'doMgL',
    label: 'Oksigen terlarut (DO)',
    short: 'DO',
    unit: 'mg/L',
    decimals: 1,
    color: '#43A66B',
    explain: 'Lele dapat mengambil udara dari permukaan, tetapi oksigen rendah tetap membuat ikan stres dan nafsu makan turun. Banyak literatur menyarankan tidak di bawah 3 mg/L; RSNI3 6484.6 menyebut > 2 mg/L untuk bioflok. Hanya bisa diketahui dengan alat ukur (DO meter).',
  },
  {
    key: 'ammoniaMgL',
    label: 'Amonia',
    short: 'Amonia',
    unit: 'mg/L',
    decimals: 2,
    color: '#D95C52',
    explain: 'Amonia berasal dari kotoran ikan dan sisa pakan. Perhatikan jenis hasil alat uji Anda: amonia bebas (NH₃) jauh lebih beracun daripada total amonia nitrogen (TAN). Preset konvensional memakai batas ketat 0,1 mg/L; preset bioflok memakai TAN < 5 mg/L sesuai RSNI3 6484.6.',
  },
  {
    key: 'nitriteMgL',
    label: 'Nitrit',
    short: 'Nitrit',
    unit: 'mg/L',
    decimals: 2,
    color: '#8A6BBE',
    explain: 'Nitrit adalah hasil peruraian amonia yang mengganggu pengangkutan oksigen dalam darah ikan. Literatur perikanan sering mengutip batas 0,06 mg/L (PP 82/2001).',
  },
];

export type RangeStatus = 'normal' | 'rendah' | 'tinggi' | 'tidak_diukur';

export function checkRange(value: number | undefined, range: Range): RangeStatus {
  if (value === undefined || value === null || !Number.isFinite(value)) return 'tidak_diukur';
  if (range.min !== undefined && value < range.min) return 'rendah';
  if (range.max !== undefined && value > range.max) return 'tinggi';
  return 'normal';
}

export function rangeLabel(range: Range, unit: string): string {
  const u = unit ? ` ${unit}` : '';
  const f = (n: number) => String(n).replace('.', ',');
  if (range.min !== undefined && range.max !== undefined) return `${f(range.min)}–${f(range.max)}${u}`;
  if (range.min !== undefined) return `≥ ${f(range.min)}${u}`;
  if (range.max !== undefined) return `≤ ${f(range.max)}${u}`;
  return 'tidak ditetapkan';
}
