/**
 * Model data aplikasi. Semua entitas pengguna disimpan di IndexedDB (lihat
 * src/db/db.ts). Tanggal disimpan sebagai string ISO "YYYY-MM-DD" (tanpa zona
 * waktu) agar tidak bergeser antarzona; waktu sebagai "HH:mm".
 */

export type ISODate = string;

/** Kolom umum yang dimiliki setiap catatan pengguna. */
export interface BaseRecord {
  id: string;
  createdAt: number;
  updatedAt: number;
}

// ---------------------------------------------------------------- Profil

export type ExperienceLevel = 'belum' | 'pemula' | 'menengah' | 'berpengalaman';
export type BusinessScale = 'belajar' | 'rumahan' | 'kecil' | 'menengah';

export interface UserProfile {
  id: 'me';
  farmerName: string;
  businessName: string;
  location: string;
  experience: ExperienceLevel;
  scale: BusinessScale;
  notes: string;
  updatedAt: number;
}

// ---------------------------------------------------------------- Kolam

export type PondType = 'terpal' | 'beton' | 'tanah' | 'bioflok' | 'drum' | 'lainnya';
export type PondShape = 'persegi' | 'bulat';

export interface Pond extends BaseRecord {
  name: string;
  type: PondType;
  shape: PondShape;
  /** Ukuran selalu disimpan dalam meter. */
  lengthM?: number;
  widthM?: number;
  diameterM?: number;
  /** Kedalaman kolam (dinding). */
  depthM?: number;
  /** Tinggi air yang dipakai untuk menghitung volume. */
  waterHeightM?: number;
  /** Volume air dalam liter (dihitung atau diisi manual). */
  volumeL?: number;
  volumeManual: boolean;
  /** Kapasitas rencana dalam ekor. */
  plannedCapacity?: number;
  location: string;
  builtDate?: ISODate;
  notes: string;
  archived: boolean;
}

// ---------------------------------------------------------------- Siklus

export type CycleStatus =
  | 'persiapan'
  | 'penebaran'
  | 'pemeliharaan'
  | 'pembesaran'
  | 'persiapan_panen'
  | 'selesai'
  | 'dibatalkan';

export interface StatusChange {
  status: CycleStatus;
  date: ISODate;
  note?: string;
}

export interface CultivationCycle extends BaseRecord {
  name: string;
  pondId: string;
  speciesId: string;
  startDate: ISODate;
  seedCount: number;
  /** Ukuran benih, misalnya "5–7 cm". */
  seedSize: string;
  /** Berat rata-rata benih (gram), opsional, untuk FCR dan pertumbuhan. */
  seedWeightG?: number;
  seedPricePerFish?: number;
  seedSource: string;
  targetWeightG?: number;
  targetHarvestDate?: ISODate;
  status: CycleStatus;
  statusHistory: StatusChange[];
  notes: string;
  /** Id pengeluaran pembelian benih yang dibuat otomatis (jika dipilih). */
  seedExpenseId?: string;
}

/** Penambahan atau pengurangan ikan di luar kematian dan panen. */
export type StockChangeType = 'tambah' | 'pindah_keluar' | 'koreksi_tambah' | 'koreksi_kurang';

export interface FishStockRecord extends BaseRecord {
  cycleId: string;
  pondId: string;
  date: ISODate;
  type: StockChangeType;
  count: number;
  notes: string;
}

// ---------------------------------------------------------------- Pakan

export type FeedKind = 'pelet_apung' | 'pelet_tenggelam' | 'tepung' | 'alami' | 'lainnya';

export interface FeedType extends BaseRecord {
  name: string;
  kind: FeedKind;
  brand: string;
  pelletSize: string;
  proteinPct?: number;
  pricePerKg?: number;
  archived: boolean;
}

export interface FeedingRecord extends BaseRecord {
  cycleId: string;
  pondId: string;
  date: ISODate;
  time: string;
  feedTypeId?: string;
  feedName: string;
  brand: string;
  pelletSize: string;
  /** Selalu disimpan dalam kilogram. */
  amountKg: number;
  fishCountEst?: number;
  /** Harga per kg saat dicatat (untuk estimasi biaya pakan terpakai). */
  pricePerKg?: number;
  notes: string;
}

// ---------------------------------------------------------------- Kualitas air

export type WaterColor = '' | 'jernih' | 'hijau_muda' | 'hijau_pekat' | 'coklat' | 'keruh' | 'hitam' | 'lainnya';
export type WaterSmell = '' | 'normal' | 'amis' | 'busuk' | 'lainnya';
export type GeneralCondition = '' | 'baik' | 'perlu_perhatian' | 'buruk';

export interface WaterQualityRecord extends BaseRecord {
  pondId: string;
  cycleId?: string;
  date: ISODate;
  time: string;
  /** Nilai hasil pengukuran pengguna. Kosong berarti tidak diukur. */
  temperatureC?: number;
  ph?: number;
  doMgL?: number;
  ammoniaMgL?: number;
  nitriteMgL?: number;
  color: WaterColor;
  smell: WaterSmell;
  condition: GeneralCondition;
  notes: string;
}

// ---------------------------------------------------------------- Sampling

export interface GrowthSamplingRecord extends BaseRecord {
  cycleId: string;
  pondId: string;
  date: ISODate;
  sampleCount: number;
  sampleWeightG: number;
  /** Perkiraan populasi yang dimasukkan atau disetujui pengguna. */
  populationEst?: number;
  notes: string;
}

// ---------------------------------------------------------------- Kematian

export interface FishMortalityRecord extends BaseRecord {
  cycleId: string;
  pondId: string;
  date: ISODate;
  count: number;
  symptoms: string;
  behavior: string;
  waterCondition: string;
  suspectedCause: string;
  action: string;
  notes: string;
}

// ---------------------------------------------------------------- Aktivitas & pengingat

export type ActivityType =
  | 'pakan'
  | 'cek_air'
  | 'cek_ikan'
  | 'sampling'
  | 'bersih_kolam'
  | 'ganti_air'
  | 'sortir'
  | 'beli_pakan'
  | 'persiapan_panen'
  | 'panen'
  | 'lainnya';

export interface FarmingActivity extends BaseRecord {
  title: string;
  type: ActivityType;
  pondId?: string;
  cycleId?: string;
  /** Tanggal pertama (atau satu-satunya) aktivitas. */
  date: ISODate;
  time?: string;
  /** 0 = tidak berulang; n = berulang setiap n hari. */
  repeatEveryDays: number;
  repeatUntil?: ISODate;
  /** Tanggal-tanggal kemunculan yang sudah ditandai selesai. */
  doneDates: ISODate[];
  /** Tanggal kemunculan yang dilewati/dihapus dari seri berulang. */
  skippedDates: ISODate[];
  reminder: boolean;
  /** Dasar id notifikasi lokal Android (unik per aktivitas). */
  notificationBase: number;
  notes: string;
}

// ---------------------------------------------------------------- Panen

export interface HarvestRecord extends BaseRecord {
  cycleId: string;
  pondId: string;
  date: ISODate;
  /** Jumlah ekor yang dipanen (opsional; bila kosong dihitung sebagai estimasi). */
  fishCount?: number;
  totalWeightKg: number;
  pricePerKg?: number;
  buyer: string;
  /** Panen terakhir menandai bahwa kolam sudah kosong. */
  isFinal: boolean;
  notes: string;
  incomeId?: string;
}

// ---------------------------------------------------------------- Keuangan

export type ExpenseCategory =
  | 'benih'
  | 'pakan'
  | 'obat_perawatan'
  | 'pembuatan_kolam'
  | 'peralatan'
  | 'listrik'
  | 'air'
  | 'transportasi'
  | 'tenaga_kerja'
  | 'lainnya';

export type CostKind = 'investasi' | 'operasional';

export interface ExpenseRecord extends BaseRecord {
  date: ISODate;
  category: ExpenseCategory;
  kind: CostKind;
  amount: number;
  description: string;
  pondId?: string;
  cycleId?: string;
  /** Asal catatan: manual atau dibuat otomatis dari siklus (benih). */
  source: 'manual' | 'benih_siklus';
}

export type IncomeCategory = 'penjualan_lele' | 'hasil_sampingan' | 'lainnya';

export interface IncomeRecord extends BaseRecord {
  date: ISODate;
  category: IncomeCategory;
  amount: number;
  description: string;
  pondId?: string;
  cycleId?: string;
  harvestId?: string;
}

// ---------------------------------------------------------------- Jurnal & foto

export type JournalCategory = 'kondisi_air' | 'nafsu_makan' | 'sampling' | 'kendala' | 'strategi_pakan' | 'persiapan_panen' | 'umum';

export interface JournalEntry extends BaseRecord {
  date: ISODate;
  pondId?: string;
  cycleId?: string;
  title: string;
  body: string;
  category: JournalCategory;
  photoIds: string[];
}

export interface Photo {
  id: string;
  blob: Blob;
  width: number;
  height: number;
  size: number;
  createdAt: number;
}

// ---------------------------------------------------------------- Belajar & kalkulator

export interface LearningProgress {
  articleId: string;
  readAt?: number;
  lastOpenedAt: number;
}

export interface FavoriteArticle {
  articleId: string;
  createdAt: number;
}

export interface CalculatorHistory {
  id: string;
  calcId: string;
  title: string;
  inputs: Record<string, number | string>;
  summary: { label: string; value: string }[];
  createdAt: number;
}
