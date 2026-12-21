/**
 * Definisi 8 kalkulator budidaya: input, rumus, asumsi, dan penjelasan.
 * Perhitungan memakai fungsi murni di ./formulas (sudah diuji).
 */
import type { Option } from '../constants/options';
import type { CultivationCycle, Pond } from '../models/types';
import type { CycleSummary } from '../services/analytics';
import { formatKg, formatNumber, formatPercent, formatRupiah, numToInput, moneyToInput, parseNumber } from '../utils/format';
import { capitalNeed, fcr, feedNeed, harvestEstimate, pondVolume, profit, seedNeed, suggestedFeedingRate, survivalRate, biomassKg, type VolumeShape } from './formulas';

export type CalcId = 'volume' | 'benih' | 'pakan' | 'panen' | 'modal' | 'keuntungan' | 'fcr' | 'sr';

export interface CalcField {
  key: string;
  label: string;
  kind: 'number' | 'money' | 'select';
  unit?: string;
  integer?: boolean;
  optional?: boolean;
  hint?: string;
  options?: Option<string>[];
  /** tampilkan hanya bila kondisi terpenuhi */
  when?: (v: Values) => boolean;
  defaultValue?: string;
}

export type Values = Record<string, string>;

export interface CalcResultRow {
  label: string;
  value: string;
  main?: boolean;
}

export interface CalcOutput {
  rows: CalcResultRow[];
  warnings: string[];
  notes: string[];
}

export interface CalcDef {
  id: CalcId;
  title: string;
  short: string;
  fields: CalcField[];
  formula: string[];
  assumptions: string[];
  explanation: string;
  /** null bila input belum lengkap */
  compute: (v: Values) => CalcOutput | null;
  fromCycle?: (s: CycleSummary, c: CultivationCycle, pond?: Pond) => Values;
}

const n = (v: Values, k: string) => parseNumber(v[k]);
const req = (...xs: (number | undefined)[]) => xs.every((x) => x !== undefined && Number.isFinite(x));

const SHAPES: Option<VolumeShape>[] = [
  { value: 'persegi', label: 'Persegi / persegi panjang' },
  { value: 'bulat', label: 'Bulat (silinder)' },
  { value: 'trapesium', label: 'Kolam tanah (dinding miring)' },
];

export const CALCULATORS: CalcDef[] = [
  {
    id: 'volume',
    title: 'Volume kolam',
    short: 'Luas permukaan dan volume air kolam',
    fields: [
      { key: 'shape', label: 'Bentuk kolam', kind: 'select', options: SHAPES, defaultValue: 'persegi' },
      { key: 'length', label: 'Panjang', kind: 'number', unit: 'm', when: (v) => v.shape !== 'bulat', hint: 'Untuk kolam tanah: panjang di permukaan air' },
      { key: 'width', label: 'Lebar', kind: 'number', unit: 'm', when: (v) => v.shape !== 'bulat' },
      { key: 'bottomLength', label: 'Panjang dasar', kind: 'number', unit: 'm', when: (v) => v.shape === 'trapesium' },
      { key: 'bottomWidth', label: 'Lebar dasar', kind: 'number', unit: 'm', when: (v) => v.shape === 'trapesium' },
      { key: 'diameter', label: 'Diameter', kind: 'number', unit: 'm', when: (v) => v.shape === 'bulat' },
      { key: 'waterHeight', label: 'Tinggi air', kind: 'number', unit: 'm', hint: 'Ukur tinggi air, bukan tinggi dinding kolam' },
    ],
    formula: ['Persegi: V = p × l × t', 'Bulat: V = π × (d ÷ 2)² × t', 'Dinding miring: V = t ÷ 6 × (A atas + A dasar + 4 × A tengah)', '1 m³ = 1.000 liter'],
    assumptions: ['Semua ukuran dalam meter', 'Dinding kolam persegi dan bulat dianggap tegak lurus', 'Dasar kolam dianggap rata'],
    explanation: 'Volume air dipakai untuk menentukan kepadatan tebar, takaran perlakuan air, dan kebutuhan penggantian air. Gunakan tinggi air sebenarnya, bukan tinggi kolam.',
    compute: (v) => {
      const shape = (v.shape || 'persegi') as VolumeShape;
      const h = n(v, 'waterHeight');
      const ok = shape === 'bulat' ? req(n(v, 'diameter'), h) : shape === 'trapesium' ? req(n(v, 'length'), n(v, 'width'), n(v, 'bottomLength'), n(v, 'bottomWidth'), h) : req(n(v, 'length'), n(v, 'width'), h);
      if (!ok) return null;
      const r = pondVolume({ shape, length: n(v, 'length'), width: n(v, 'width'), diameter: n(v, 'diameter'), bottomLength: n(v, 'bottomLength'), bottomWidth: n(v, 'bottomWidth'), waterHeight: h! });
      const warnings: string[] = [];
      if (h! > 2) warnings.push('Tinggi air lebih dari 2 m. Periksa kembali satuan yang dimasukkan.');
      if (shape === 'trapesium' && ((n(v, 'bottomLength') ?? 0) > (n(v, 'length') ?? 0) || (n(v, 'bottomWidth') ?? 0) > (n(v, 'width') ?? 0))) warnings.push('Ukuran dasar biasanya lebih kecil dari ukuran permukaan.');
      return {
        rows: [
          { label: 'Volume air', value: `${formatNumber(r.volumeL, 0)} liter`, main: true },
          { label: 'Volume air (m³)', value: `${formatNumber(r.volumeM3, 2)} m³` },
          { label: 'Luas permukaan', value: `${formatNumber(r.surfaceAreaM2, 2)} m²` },
        ],
        warnings,
        notes: [],
      };
    },
    fromCycle: (_s, _c, pond): Values =>
      pond
        ? {
            shape: pond.shape,
            length: numToInput(pond.lengthM),
            width: numToInput(pond.widthM),
            diameter: numToInput(pond.diameterM),
            waterHeight: numToInput(pond.waterHeightM ?? pond.depthM),
          }
        : {},
  },
  {
    id: 'benih',
    title: 'Kebutuhan benih',
    short: 'Jumlah benih sesuai volume dan kepadatan',
    fields: [
      { key: 'volume', label: 'Volume air', kind: 'number', unit: 'm³', hint: 'Hitung dulu dengan kalkulator volume bila belum tahu' },
      { key: 'density', label: 'Target kepadatan', kind: 'number', unit: 'ekor/m³', integer: true, hint: 'Sesuaikan dengan sistem, aerasi, dan pengalaman Anda' },
      { key: 'manual', label: 'Rencana jumlah benih (opsional)', kind: 'number', unit: 'ekor', integer: true, optional: true },
    ],
    formula: ['Jumlah benih = volume air (m³) × kepadatan (ekor/m³)', 'Kepadatan aktual = rencana benih ÷ volume air'],
    assumptions: [
      'Kepadatan ditentukan sendiri oleh pengguna; tidak ada satu angka yang cocok untuk semua kolam',
      'Sebagai gambaran, RSNI3 6484.6 (sistem bioflok) menyebut padat tebar minimal 250 ekor/m³ dengan aerasi terus-menerus. Kolam tanpa aerasi umumnya memakai kepadatan jauh lebih rendah.',
    ],
    explanation: 'Kepadatan yang terlalu tinggi meningkatkan risiko kualitas air buruk, pertumbuhan tidak seragam, dan kematian. Pemula disarankan memulai dengan kepadatan sedang lalu meningkat bertahap sesuai pengalaman.',
    compute: (v) => {
      const vol = n(v, 'volume');
      const d = n(v, 'density');
      if (!req(vol, d)) return null;
      const r = seedNeed({ volumeM3: vol!, targetDensity: d!, manualCount: n(v, 'manual') });
      const rows: CalcResultRow[] = [{ label: 'Perkiraan kebutuhan benih', value: `${formatNumber(r.estimatedSeeds, 0)} ekor`, main: true }];
      const warnings: string[] = [];
      if (r.actualDensity !== undefined) {
        rows.push({ label: 'Kepadatan rencana', value: `${formatNumber(r.actualDensity, 0)} ekor/m³` });
        if (r.percentOfTarget !== undefined) rows.push({ label: 'Terhadap target', value: formatPercent(r.percentOfTarget, 0) });
        if (r.exceedsTarget) warnings.push('Rencana jumlah benih melebihi target kepadatan. Pastikan aerasi dan pengelolaan air memadai.');
      }
      return { rows, warnings, notes: ['Pertimbangkan membeli sedikit lebih banyak untuk mengantisipasi kematian awal, sesuai pengalaman Anda.'] };
    },
    fromCycle: (_s, c, pond) => ({ volume: pond?.volumeL ? numToInput(pond.volumeL / 1000) : '', manual: numToInput(c.seedCount) }),
  },
  {
    id: 'pakan',
    title: 'Kebutuhan pakan',
    short: 'Pakan harian, per pemberian, dan mingguan',
    fields: [
      { key: 'count', label: 'Jumlah ikan', kind: 'number', unit: 'ekor', integer: true },
      { key: 'weight', label: 'Berat rata-rata', kind: 'number', unit: 'gram', hint: 'Dari hasil sampling terakhir' },
      { key: 'rate', label: 'Persentase pakan per hari', kind: 'number', unit: '%', hint: 'Kosongkan untuk memakai saran dari tabel RSNI3 6484.6', optional: true },
      { key: 'freq', label: 'Frekuensi pemberian', kind: 'number', unit: 'kali/hari', integer: true, defaultValue: '3' },
      { key: 'price', label: 'Harga pakan per kg (opsional)', kind: 'money', optional: true },
    ],
    formula: ['Biomassa (kg) = jumlah ikan × berat rata-rata (g) ÷ 1.000', 'Pakan per hari = biomassa × persentase pakan ÷ 100', 'Pakan per pemberian = pakan per hari ÷ frekuensi', 'Pakan per minggu = pakan per hari × 7'],
    assumptions: [
      'Saran persentase mengikuti tabel RSNI3 6484.6 (bioflok): 2–5 g: 5%, 6–10 g: 4%, 11–35 g: 3%, 36–50 g: 2,5%, 51–70 g: 2,2%, >70 g: 2% dari biomassa per hari',
      'Persentase dapat diubah sesuai merek pakan, suhu, dan nafsu makan ikan',
      'Jumlah ikan adalah perkiraan populasi hidup saat ini',
    ],
    explanation: 'Hasil ini adalah titik awal. Amati respons ikan saat makan: kurangi bila banyak pakan tersisa, dan kurangi pula saat suhu air rendah, cuaca buruk, atau kualitas air menurun. Ikuti juga petunjuk pada kemasan pakan.',
    compute: (v) => {
      const count = n(v, 'count');
      const w = n(v, 'weight');
      const freq = n(v, 'freq') ?? 3;
      if (!req(count, w)) return null;
      const suggested = suggestedFeedingRate(w!);
      const rate = n(v, 'rate') ?? suggested;
      const r = feedNeed({ fishCount: count!, avgWeightG: w!, feedingRatePct: rate, frequency: freq, pricePerKg: n(v, 'price') });
      const rows: CalcResultRow[] = [
        { label: 'Pakan per hari', value: formatKg(r.dailyKg, 2), main: true },
        { label: `Per pemberian (${Math.max(1, Math.round(freq))}×/hari)`, value: formatKg(r.perFeedingKg, 2) },
        { label: 'Pakan per minggu', value: formatKg(r.weeklyKg, 1) },
        { label: 'Biomassa ikan', value: formatKg(r.biomassKg, 1) },
        { label: 'Persentase dipakai', value: `${formatNumber(rate, 1)}%${n(v, 'rate') === undefined ? ' (saran tabel)' : ''}` },
      ];
      if (r.dailyCost !== undefined) rows.push({ label: 'Biaya pakan per hari', value: formatRupiah(r.dailyCost) }, { label: 'Biaya pakan per minggu', value: formatRupiah(r.weeklyCost) });
      const warnings: string[] = [];
      if (rate > 10) warnings.push('Persentase pakan di atas 10% per hari sangat tinggi. Periksa kembali.');
      return { rows, warnings, notes: [`Saran tabel untuk berat ${formatNumber(w!, 1)} g: ${formatNumber(suggested, 1)}% per hari.`] };
    },
    fromCycle: (s) => ({ count: numToInput(s.population), weight: numToInput(s.latestAvgWeightG ? Math.round(s.latestAvgWeightG * 10) / 10 : undefined) }),
  },
  {
    id: 'panen',
    title: 'Estimasi panen',
    short: 'Perkiraan jumlah dan berat hasil panen',
    fields: [
      { key: 'seed', label: 'Jumlah benih ditebar', kind: 'number', unit: 'ekor', integer: true },
      { key: 'sr', label: 'Perkiraan SR (tingkat hidup)', kind: 'number', unit: '%', hint: 'Gunakan pengalaman siklus sebelumnya bila ada' },
      { key: 'target', label: 'Target berat per ekor', kind: 'number', unit: 'gram', hint: 'Misalnya 100–125 g (8–10 ekor/kg)' },
      { key: 'price', label: 'Perkiraan harga jual per kg (opsional)', kind: 'money', optional: true },
    ],
    formula: ['Ikan hidup = jumlah benih × SR ÷ 100', 'Estimasi berat panen (kg) = ikan hidup × target berat (g) ÷ 1.000', 'Ukuran = 1.000 ÷ target berat (ekor/kg)', 'Perkiraan omzet = berat panen × harga per kg'],
    assumptions: ['SR dan target berat adalah asumsi Anda sendiri', 'Semua ikan dianggap mencapai berat target; kenyataannya ukuran ikan bervariasi', 'Harga jual pasar dapat berubah'],
    explanation: 'Estimasi ini membantu perencanaan pembeli dan keuangan. Hasil nyata ditentukan oleh pertumbuhan, kematian, dan sortir selama pemeliharaan, sehingga perlu diperbarui dengan data sampling.',
    compute: (v) => {
      const seed = n(v, 'seed');
      const sr = n(v, 'sr');
      const t = n(v, 'target');
      if (!req(seed, sr, t)) return null;
      const r = harvestEstimate({ seedCount: seed!, survivalPct: sr!, targetWeightG: t! });
      const rows: CalcResultRow[] = [
        { label: 'Estimasi berat panen', value: formatKg(r.biomassKg, 1), main: true },
        { label: 'Estimasi ikan hidup', value: `${formatNumber(r.fishCount, 0)} ekor` },
      ];
      if (r.fishPerKg) rows.push({ label: 'Ukuran', value: `±${formatNumber(r.fishPerKg, 1)} ekor/kg` });
      const price = n(v, 'price');
      if (price !== undefined) rows.push({ label: 'Perkiraan omzet', value: formatRupiah(r.biomassKg * price) });
      const warnings: string[] = [];
      if (sr! > 100) warnings.push('SR tidak bisa lebih dari 100%. Nilai dibatasi 100%.');
      return { rows, warnings, notes: ['Ini adalah estimasi, bukan hasil nyata.'] };
    },
    fromCycle: (s, c) => ({ seed: numToInput(c.seedCount), sr: s.survivalPct !== undefined ? numToInput(Math.round(s.survivalPct)) : '', target: numToInput(c.targetWeightG) }),
  },
  {
    id: 'modal',
    title: 'Modal awal',
    short: 'Rincian biaya investasi dan operasional',
    fields: [
      { key: 'kolam', label: 'Kolam / terpal / rangka', kind: 'money', optional: true },
      { key: 'peralatan', label: 'Peralatan (aerator, jaring, ember, timbangan)', kind: 'money', optional: true },
      { key: 'benih', label: 'Benih', kind: 'money', optional: true },
      { key: 'pakan', label: 'Pakan satu siklus', kind: 'money', optional: true },
      { key: 'listrik', label: 'Listrik & air', kind: 'money', optional: true },
      { key: 'tenaga', label: 'Tenaga kerja', kind: 'money', optional: true },
      { key: 'transport', label: 'Transportasi', kind: 'money', optional: true },
      { key: 'lain', label: 'Lain-lain / cadangan', kind: 'money', optional: true },
    ],
    formula: ['Investasi = kolam + peralatan', 'Operasional = benih + pakan + listrik & air + tenaga kerja + transportasi + lain-lain', 'Total modal = investasi + operasional'],
    assumptions: ['Biaya investasi (kolam, peralatan) dapat dipakai untuk beberapa siklus', 'Masukkan harga setempat; aplikasi tidak memakai harga bawaan'],
    explanation: 'Memisahkan investasi dan operasional membantu menghitung keuntungan per siklus secara lebih adil. Siapkan juga dana cadangan untuk kejadian tak terduga.',
    compute: (v) => {
      const inv = ['kolam', 'peralatan'];
      const items = Object.keys(v)
        .filter((k) => ['kolam', 'peralatan', 'benih', 'pakan', 'listrik', 'tenaga', 'transport', 'lain'].includes(k))
        .map((k) => ({ label: k, amount: n(v, k) ?? 0, kind: (inv.includes(k) ? 'investasi' : 'operasional') as 'investasi' | 'operasional' }));
      const r = capitalNeed(items);
      if (r.total <= 0) return null;
      return {
        rows: [
          { label: 'Total modal', value: formatRupiah(r.total), main: true },
          { label: 'Investasi', value: formatRupiah(r.investment) },
          { label: 'Operasional per siklus', value: formatRupiah(r.operational) },
        ],
        warnings: [],
        notes: [],
      };
    },
  },
  {
    id: 'keuntungan',
    title: 'Keuntungan',
    short: 'Omzet, laba, margin, dan harga impas',
    fields: [
      { key: 'cost', label: 'Biaya produksi', kind: 'money', hint: 'Benih, pakan, listrik, tenaga kerja, dll.' },
      { key: 'kg', label: 'Berat panen', kind: 'number', unit: 'kg' },
      { key: 'price', label: 'Harga jual per kg', kind: 'money' },
      { key: 'extra', label: 'Biaya tambahan (opsional)', kind: 'money', optional: true, hint: 'Misalnya biaya panen atau pengiriman' },
    ],
    formula: ['Omzet = berat panen × harga per kg', 'Total biaya = biaya produksi + biaya tambahan', 'Keuntungan = omzet − total biaya', 'Margin = keuntungan ÷ omzet × 100%', 'Harga impas = total biaya ÷ berat panen'],
    assumptions: ['Seluruh hasil panen terjual dengan harga yang dimasukkan', 'Penyusutan investasi tidak dihitung kecuali Anda memasukkannya ke biaya'],
    explanation: 'Harga impas menunjukkan harga jual terendah per kg agar tidak rugi. Bila harga pasar mendekati harga impas, cari cara menurunkan biaya (terutama pakan) atau menaikkan nilai jual.',
    compute: (v) => {
      const cost = n(v, 'cost');
      const kg = n(v, 'kg');
      const price = n(v, 'price');
      if (!req(cost, kg, price)) return null;
      const r = profit({ productionCost: cost!, harvestKg: kg!, pricePerKg: price!, extraCost: n(v, 'extra') });
      const rows: CalcResultRow[] = [
        { label: r.profit >= 0 ? 'Keuntungan' : 'Kerugian', value: formatRupiah(r.profit), main: true },
        { label: 'Omzet', value: formatRupiah(r.revenue) },
        { label: 'Total biaya', value: formatRupiah(r.totalCost) },
      ];
      if (r.marginPct !== undefined) rows.push({ label: 'Margin', value: formatPercent(r.marginPct) });
      if (r.breakEvenPricePerKg !== undefined) rows.push({ label: 'Harga impas', value: `${formatRupiah(r.breakEvenPricePerKg)}/kg` });
      return { rows, warnings: r.profit < 0 ? ['Dengan angka ini usaha mengalami kerugian.'] : [], notes: [] };
    },
    fromCycle: (s) => ({ cost: moneyToInput(s.expenseOperational || undefined), kg: numToInput(s.harvestKg || s.estimatedHarvestKg ? Math.round((s.harvestKg || s.estimatedHarvestKg || 0) * 10) / 10 : undefined) }),
  },
  {
    id: 'fcr',
    title: 'FCR (rasio konversi pakan)',
    short: 'Efisiensi pakan terhadap pertambahan berat',
    fields: [
      { key: 'feed', label: 'Total pakan diberikan', kind: 'number', unit: 'kg' },
      { key: 'initial', label: 'Biomassa awal', kind: 'number', unit: 'kg', hint: 'Jumlah benih × berat benih ÷ 1.000' },
      { key: 'final', label: 'Biomassa akhir', kind: 'number', unit: 'kg', hint: 'Total panen + perkiraan ikan yang masih di kolam' },
    ],
    formula: ['Pertambahan biomassa = biomassa akhir − biomassa awal', 'FCR = total pakan ÷ pertambahan biomassa'],
    assumptions: ['Total pakan mencakup seluruh pakan dalam periode yang sama', 'Biomassa akhir dari penimbangan panen atau sampling'],
    explanation: 'FCR 1,0 berarti 1 kg pakan menghasilkan 1 kg daging. Makin kecil FCR makin efisien. Kajian KKP menyebut FCR lele pada sistem konvensional sekitar 1,0–1,1; angka di lapangan sangat bervariasi.',
    compute: (v) => {
      const feed = n(v, 'feed');
      const i = n(v, 'initial');
      const f = n(v, 'final');
      if (!req(feed, i, f)) return null;
      const r = fcr({ totalFeedKg: feed!, initialBiomassKg: i!, finalBiomassKg: f! });
      if (r.fcr === undefined) return { rows: [{ label: 'Pertambahan biomassa', value: formatKg(r.biomassGainKg, 1), main: true }], warnings: ['Biomassa akhir harus lebih besar dari biomassa awal untuk menghitung FCR.'], notes: [] };
      const warnings: string[] = [];
      if (r.fcr > 1.5) warnings.push('FCR cukup tinggi. Periksa takaran pakan, sisa pakan, dan kualitas air.');
      return {
        rows: [
          { label: 'FCR', value: formatNumber(r.fcr, 2), main: true },
          { label: 'Pertambahan biomassa', value: formatKg(r.biomassGainKg, 1) },
          { label: 'Pakan per kg daging', value: formatKg(r.fcr, 2) },
        ],
        warnings,
        notes: [],
      };
    },
    fromCycle: (s, c) => {
      const init = c.seedWeightG ? biomassKg(c.seedCount, c.seedWeightG) : undefined;
      const final = s.harvestKg + (s.biomassKg ?? 0);
      return { feed: numToInput(Math.round(s.totalFeedKg * 100) / 100), initial: numToInput(init !== undefined ? Math.round(init * 100) / 100 : undefined), final: numToInput(final ? Math.round(final * 10) / 10 : undefined) };
    },
  },
  {
    id: 'sr',
    title: 'SR (tingkat kelangsungan hidup)',
    short: 'Persentase ikan hidup dari tebar awal',
    fields: [
      { key: 'initial', label: 'Jumlah tebar awal', kind: 'number', unit: 'ekor', integer: true },
      { key: 'alive', label: 'Jumlah ikan hidup / dipanen', kind: 'number', unit: 'ekor', integer: true },
    ],
    formula: ['SR = jumlah ikan hidup ÷ jumlah tebar awal × 100%', 'Kematian = 100% − SR'],
    assumptions: ['Jumlah ikan hidup dihitung atau diperkirakan dari panen dan sisa di kolam', 'Ikan yang dipindahkan ke kolam lain tidak dihitung mati'],
    explanation: 'SR menggambarkan keberhasilan menjaga ikan tetap hidup. Kajian KKP mencatat SR lele konvensional sekitar 70% dan lele sangkuriang 80–90% pada kondisi penelitian; hasil di kolam Anda bisa berbeda.',
    compute: (v) => {
      const i = n(v, 'initial');
      const a = n(v, 'alive');
      if (!req(i, a)) return null;
      const sr = survivalRate(i!, a!);
      if (sr === undefined) return null;
      const warnings: string[] = [];
      if (a! > i!) warnings.push('Jumlah hidup lebih besar dari tebar awal. Periksa kembali data Anda.');
      return {
        rows: [
          { label: 'SR', value: formatPercent(sr), main: true },
          { label: 'Tingkat kematian', value: formatPercent(Math.max(0, 100 - sr)) },
          { label: 'Ikan hilang/mati', value: `${formatNumber(Math.max(0, i! - a!), 0)} ekor` },
        ],
        warnings,
        notes: [],
      };
    },
    fromCycle: (s, c) => ({ initial: numToInput(c.seedCount + s.added - s.removed), alive: numToInput(s.population + s.harvestedCount) }),
  },
];

export function calculatorById(id: string): CalcDef | undefined {
  return CALCULATORS.find((c) => c.id === id);
}

export function initialValues(def: CalcDef): Values {
  const v: Values = {};
  for (const f of def.fields) v[f.key] = f.defaultValue ?? '';
  return v;
}
