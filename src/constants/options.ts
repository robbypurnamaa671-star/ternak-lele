import type {
  ActivityType,
  BusinessScale,
  CostKind,
  CycleStatus,
  ExperienceLevel,
  ExpenseCategory,
  FeedKind,
  GeneralCondition,
  IncomeCategory,
  JournalCategory,
  PondType,
  StockChangeType,
  WaterColor,
  WaterSmell,
} from '../models/types';

export interface Option<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

export const POND_TYPES: Option<PondType>[] = [
  { value: 'terpal', label: 'Kolam terpal', hint: 'Murah, cepat dibuat, mudah dipindah' },
  { value: 'beton', label: 'Kolam beton', hint: 'Awet, mudah dibersihkan, modal lebih besar' },
  { value: 'tanah', label: 'Kolam tanah', hint: 'Alami, butuh lahan dan pengelolaan dasar kolam' },
  { value: 'bioflok', label: 'Kolam bioflok', hint: 'Padat tebar tinggi, wajib aerasi terus-menerus' },
  { value: 'drum', label: 'Drum / wadah kecil', hint: 'Skala belajar atau pekarangan sempit' },
  { value: 'lainnya', label: 'Lainnya' },
];

export const CYCLE_STATUSES: Option<CycleStatus>[] = [
  { value: 'persiapan', label: 'Persiapan kolam', hint: 'Kolam dibersihkan, diisi air, dan disiapkan' },
  { value: 'penebaran', label: 'Penebaran benih', hint: 'Benih datang, aklimatisasi, dan ditebar' },
  { value: 'pemeliharaan', label: 'Masa pemeliharaan', hint: 'Minggu-minggu awal setelah tebar' },
  { value: 'pembesaran', label: 'Pembesaran', hint: 'Ikan tumbuh menuju ukuran konsumsi' },
  { value: 'persiapan_panen', label: 'Persiapan panen', hint: 'Mendekati ukuran target, siapkan pembeli dan alat' },
  { value: 'selesai', label: 'Selesai panen', hint: 'Siklus ditutup' },
  { value: 'dibatalkan', label: 'Dibatalkan', hint: 'Siklus dihentikan sebelum panen' },
];

export const ACTIVE_STATUSES: CycleStatus[] = ['persiapan', 'penebaran', 'pemeliharaan', 'pembesaran', 'persiapan_panen'];

export const STOCK_TYPES: Option<StockChangeType>[] = [
  { value: 'tambah', label: 'Tebar tambahan', hint: 'Menambah benih ke siklus ini' },
  { value: 'pindah_keluar', label: 'Dipindah keluar / sortir keluar', hint: 'Ikan dipindah ke kolam lain atau dijual kecil' },
  { value: 'koreksi_tambah', label: 'Koreksi populasi (+)', hint: 'Hitungan ulang lebih banyak dari catatan' },
  { value: 'koreksi_kurang', label: 'Koreksi populasi (−)', hint: 'Hitungan ulang lebih sedikit dari catatan' },
];

export const FEED_KINDS: Option<FeedKind>[] = [
  { value: 'pelet_apung', label: 'Pelet apung' },
  { value: 'pelet_tenggelam', label: 'Pelet tenggelam' },
  { value: 'tepung', label: 'Pakan tepung / remah' },
  { value: 'alami', label: 'Pakan alami / tambahan' },
  { value: 'lainnya', label: 'Lainnya' },
];

export const WATER_COLORS: Option<WaterColor>[] = [
  { value: '', label: 'Tidak dicatat' },
  { value: 'jernih', label: 'Jernih' },
  { value: 'hijau_muda', label: 'Hijau muda / kecoklatan cerah' },
  { value: 'hijau_pekat', label: 'Hijau pekat' },
  { value: 'coklat', label: 'Coklat' },
  { value: 'keruh', label: 'Keruh / berlumpur' },
  { value: 'hitam', label: 'Gelap kehitaman' },
  { value: 'lainnya', label: 'Lainnya' },
];

export const WATER_SMELLS: Option<WaterSmell>[] = [
  { value: '', label: 'Tidak dicatat' },
  { value: 'normal', label: 'Normal / tidak menyengat' },
  { value: 'amis', label: 'Amis kuat' },
  { value: 'busuk', label: 'Busuk / menyengat' },
  { value: 'lainnya', label: 'Lainnya' },
];

export const CONDITIONS: Option<GeneralCondition>[] = [
  { value: '', label: 'Belum dinilai' },
  { value: 'baik', label: 'Baik' },
  { value: 'perlu_perhatian', label: 'Perlu perhatian' },
  { value: 'buruk', label: 'Buruk' },
];

export const ACTIVITY_TYPES: Option<ActivityType>[] = [
  { value: 'pakan', label: 'Pemberian pakan' },
  { value: 'cek_air', label: 'Pemeriksaan kualitas air' },
  { value: 'cek_ikan', label: 'Pengecekan kondisi ikan' },
  { value: 'sampling', label: 'Sampling pertumbuhan' },
  { value: 'bersih_kolam', label: 'Pembersihan kolam' },
  { value: 'ganti_air', label: 'Penggantian air' },
  { value: 'sortir', label: 'Sortir ikan' },
  { value: 'beli_pakan', label: 'Pembelian pakan' },
  { value: 'persiapan_panen', label: 'Persiapan panen' },
  { value: 'panen', label: 'Panen' },
  { value: 'lainnya', label: 'Aktivitas lain' },
];

export const REPEAT_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: 'Tidak berulang' },
  { value: 1, label: 'Setiap hari' },
  { value: 2, label: 'Setiap 2 hari' },
  { value: 3, label: 'Setiap 3 hari' },
  { value: 7, label: 'Setiap minggu' },
  { value: 14, label: 'Setiap 2 minggu' },
  { value: 30, label: 'Setiap 30 hari' },
];

export const EXPENSE_CATEGORIES: (Option<ExpenseCategory> & { defaultKind: CostKind })[] = [
  { value: 'benih', label: 'Pembelian benih', defaultKind: 'operasional' },
  { value: 'pakan', label: 'Pembelian pakan', defaultKind: 'operasional' },
  { value: 'obat_perawatan', label: 'Obat / perlengkapan perawatan', defaultKind: 'operasional' },
  { value: 'pembuatan_kolam', label: 'Pembuatan kolam', defaultKind: 'investasi' },
  { value: 'peralatan', label: 'Peralatan', defaultKind: 'investasi' },
  { value: 'listrik', label: 'Listrik', defaultKind: 'operasional' },
  { value: 'air', label: 'Air', defaultKind: 'operasional' },
  { value: 'transportasi', label: 'Transportasi', defaultKind: 'operasional' },
  { value: 'tenaga_kerja', label: 'Tenaga kerja', defaultKind: 'operasional' },
  { value: 'lainnya', label: 'Biaya lainnya', defaultKind: 'operasional' },
];

export const INCOME_CATEGORIES: Option<IncomeCategory>[] = [
  { value: 'penjualan_lele', label: 'Penjualan ikan lele' },
  { value: 'hasil_sampingan', label: 'Penjualan hasil sampingan' },
  { value: 'lainnya', label: 'Pendapatan lainnya' },
];

export const COST_KINDS: Option<CostKind>[] = [
  { value: 'operasional', label: 'Operasional', hint: 'Habis dalam satu siklus: benih, pakan, listrik, tenaga kerja' },
  { value: 'investasi', label: 'Investasi awal', hint: 'Dipakai berkali-kali: kolam, pompa, aerator, terpal' },
];

export const JOURNAL_CATEGORIES: Option<JournalCategory>[] = [
  { value: 'umum', label: 'Catatan umum' },
  { value: 'kondisi_air', label: 'Kondisi air' },
  { value: 'nafsu_makan', label: 'Nafsu makan ikan' },
  { value: 'sampling', label: 'Hasil sampling' },
  { value: 'kendala', label: 'Kendala budidaya' },
  { value: 'strategi_pakan', label: 'Strategi pemberian pakan' },
  { value: 'persiapan_panen', label: 'Persiapan panen' },
];

export const EXPERIENCE: Option<ExperienceLevel>[] = [
  { value: 'belum', label: 'Belum pernah' },
  { value: 'pemula', label: 'Pemula (< 1 tahun)' },
  { value: 'menengah', label: '1–3 tahun' },
  { value: 'berpengalaman', label: 'Lebih dari 3 tahun' },
];

export const SCALES: Option<BusinessScale>[] = [
  { value: 'belajar', label: 'Belajar / hobi' },
  { value: 'rumahan', label: 'Rumahan' },
  { value: 'kecil', label: 'Usaha kecil' },
  { value: 'menengah', label: 'Usaha menengah' },
];

export function labelOf<T extends string>(opts: Option<T>[], value: T | undefined | null): string {
  return opts.find((o) => o.value === value)?.label ?? '—';
}
