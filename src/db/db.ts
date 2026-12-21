import Dexie, { type EntityTable } from 'dexie';
import type {
  CalculatorHistory,
  CultivationCycle,
  ExpenseRecord,
  FarmingActivity,
  FavoriteArticle,
  FeedingRecord,
  FeedType,
  FishMortalityRecord,
  FishStockRecord,
  GrowthSamplingRecord,
  HarvestRecord,
  IncomeRecord,
  JournalEntry,
  LearningProgress,
  Photo,
  Pond,
  UserProfile,
  WaterQualityRecord,
} from '../models/types';

export const DB_NAME = 'ternak-lele';

/**
 * Database utama aplikasi (IndexedDB melalui Dexie).
 *
 * Versioning: setiap perubahan skema menambah `this.version(n)` baru tanpa
 * mengubah versi lama. Dexie menjalankan migrasi berurutan (lihat `.upgrade`)
 * sehingga data pengguna lama tetap aman saat aplikasi diperbarui.
 */
export class TernakLeleDB extends Dexie {
  profile!: EntityTable<UserProfile, 'id'>;
  ponds!: EntityTable<Pond, 'id'>;
  cycles!: EntityTable<CultivationCycle, 'id'>;
  stock!: EntityTable<FishStockRecord, 'id'>;
  feedTypes!: EntityTable<FeedType, 'id'>;
  feedings!: EntityTable<FeedingRecord, 'id'>;
  water!: EntityTable<WaterQualityRecord, 'id'>;
  samplings!: EntityTable<GrowthSamplingRecord, 'id'>;
  mortality!: EntityTable<FishMortalityRecord, 'id'>;
  activities!: EntityTable<FarmingActivity, 'id'>;
  harvests!: EntityTable<HarvestRecord, 'id'>;
  expenses!: EntityTable<ExpenseRecord, 'id'>;
  incomes!: EntityTable<IncomeRecord, 'id'>;
  journal!: EntityTable<JournalEntry, 'id'>;
  photos!: EntityTable<Photo, 'id'>;
  learning!: EntityTable<LearningProgress, 'articleId'>;
  favorites!: EntityTable<FavoriteArticle, 'articleId'>;
  calcHistory!: EntityTable<CalculatorHistory, 'id'>;

  constructor(name = DB_NAME) {
    super(name);

    // Versi 1: skema awal.
    this.version(1).stores({
      profile: 'id',
      ponds: 'id, type, archived, createdAt',
      cycles: 'id, pondId, status, startDate',
      stock: 'id, cycleId, pondId, date',
      feedTypes: 'id, name',
      feedings: 'id, cycleId, pondId, date',
      water: 'id, pondId, cycleId, date',
      samplings: 'id, cycleId, pondId, date',
      mortality: 'id, cycleId, pondId, date',
      activities: 'id, date, pondId, cycleId, type',
      harvests: 'id, cycleId, pondId, date',
      expenses: 'id, date, category, kind, pondId, cycleId',
      incomes: 'id, date, category, pondId, cycleId, harvestId',
      journal: 'id, date, pondId, cycleId, category',
      photos: 'id, createdAt',
      learning: 'articleId',
      favorites: 'articleId, createdAt',
      calcHistory: 'id, calcId, createdAt',
    });

    // Versi 2: indeks gabungan untuk pencegahan duplikasi transaksi dan
    // normalisasi data lama (contoh migrasi yang aman).
    this.version(2)
      .stores({
        expenses: 'id, date, category, kind, pondId, cycleId, [date+amount]',
        incomes: 'id, date, category, pondId, cycleId, harvestId, [date+amount]',
      })
      .upgrade(async (tx) => {
        await tx
          .table('activities')
          .toCollection()
          .modify((a: Partial<FarmingActivity>) => {
            if (!Array.isArray(a.doneDates)) a.doneDates = [];
            if (!Array.isArray(a.skippedDates)) a.skippedDates = [];
            if (typeof a.repeatEveryDays !== 'number') a.repeatEveryDays = 0;
          });
        await tx
          .table('journal')
          .toCollection()
          .modify((j: Partial<JournalEntry>) => {
            if (!Array.isArray(j.photoIds)) j.photoIds = [];
          });
      });
  }
}

export const db = new TernakLeleDB();

/** Tabel yang berisi data pengguna (ikut dibackup). */
export const USER_TABLES = [
  'profile',
  'ponds',
  'cycles',
  'stock',
  'feedTypes',
  'feedings',
  'water',
  'samplings',
  'mortality',
  'activities',
  'harvests',
  'expenses',
  'incomes',
  'journal',
  'photos',
  'learning',
  'favorites',
  'calcHistory',
] as const;

export type UserTableName = (typeof USER_TABLES)[number];
