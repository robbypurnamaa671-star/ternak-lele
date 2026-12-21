import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { summarizeCycle, type CycleData, type CycleSummary } from '../services/analytics';
import { loadAllCycleData, loadCycleData } from '../services/queries';
import { EMPTY_PROFILE } from '../services/profile';
import { ACTIVE_STATUSES } from '../constants/options';
import type { CultivationCycle, Pond } from '../models/types';

/**
 * Hook data reaktif: komponen otomatis diperbarui saat IndexedDB berubah.
 * Mengembalikan `undefined` selama data masih dimuat.
 */

export function usePonds(includeArchived = false) {
  return useLiveQuery(async () => {
    const all = await db.ponds.orderBy('createdAt').toArray();
    return includeArchived ? all : all.filter((p) => !p.archived);
  }, [includeArchived]);
}

export function usePond(id: string | undefined) {
  return useLiveQuery(() => (id ? db.ponds.get(id) : undefined), [id]);
}

export function useCycles() {
  return useLiveQuery(() => db.cycles.orderBy('startDate').reverse().toArray(), []);
}

export function useActiveCycles() {
  return useLiveQuery(async () => (await db.cycles.toArray()).filter((c) => ACTIVE_STATUSES.includes(c.status)).sort((a, b) => b.startDate.localeCompare(a.startDate)), []);
}

export function useCycle(id: string | undefined) {
  return useLiveQuery(() => (id ? db.cycles.get(id) : undefined), [id]);
}

export function useCycleData(id: string | undefined): { data: CycleData; summary: CycleSummary } | null | undefined {
  return useLiveQuery(async () => {
    if (!id) return null;
    const data = await loadCycleData(id);
    return data ? { data, summary: summarizeCycle(data) } : null;
  }, [id]);
}

export function useAllCycleSummaries() {
  return useLiveQuery(async () => {
    const all = await loadAllCycleData();
    return all.map((d) => ({ data: d, summary: summarizeCycle(d) }));
  }, []);
}

/** Peta id → nama untuk menampilkan nama kolam/siklus dalam daftar. */
export function useNameMaps() {
  return useLiveQuery(async () => {
    const [ponds, cycles] = await Promise.all([db.ponds.toArray(), db.cycles.toArray()]);
    return {
      pond: new Map<string, Pond>(ponds.map((p) => [p.id, p])),
      cycle: new Map<string, CultivationCycle>(cycles.map((c) => [c.id, c])),
    };
  }, []);
}

export function useProfile() {
  return useLiveQuery(async () => (await db.profile.get('me')) ?? EMPTY_PROFILE, []);
}

export function useFeedTypes(includeArchived = false) {
  return useLiveQuery(async () => {
    const all = await db.feedTypes.orderBy('name').toArray();
    return includeArchived ? all : all.filter((f) => !f.archived);
  }, [includeArchived]);
}

export function useActivities() {
  return useLiveQuery(() => db.activities.toArray(), []);
}

export function useFavorites() {
  return useLiveQuery(async () => new Set((await db.favorites.toArray()).map((f) => f.articleId)), []);
}

export function useLearning() {
  return useLiveQuery(async () => new Map((await db.learning.toArray()).map((l) => [l.articleId, l])), []);
}
