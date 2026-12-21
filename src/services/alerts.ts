import type { FarmingActivity, Pond, WaterQualityRecord } from '../models/types';
import type { CycleData, CycleSummary } from './analytics';
import { overdueOccurrences } from './activities';
import { checkRange, WATER_PARAMS, type WaterRanges } from '../constants/water';
import { addDays, daysBetween, today } from '../utils/dates';
import { formatNumber } from '../utils/format';

export interface Alert {
  id: string;
  tone: 'warning' | 'danger' | 'info';
  title: string;
  message: string;
  link?: string;
}

/**
 * Peringatan dashboard yang dihitung dari catatan pengguna (bukan dari sensor
 * atau tebakan): aktivitas terlewat, jadwal penting yang mendekat, hasil ukur
 * air di luar rentang referensi, dan kematian yang meningkat.
 */
export function computeAlerts(input: {
  cycles: { data: CycleData; summary: CycleSummary }[];
  ponds: Pond[];
  water: WaterQualityRecord[];
  activities: FarmingActivity[];
  ranges: WaterRanges;
  now?: string;
}): Alert[] {
  const now = input.now ?? today();
  const out: Alert[] = [];
  const pondName = new Map(input.ponds.map((p) => [p.id, p.name]));

  // 1. Aktivitas terlewat (7 hari terakhir).
  const overdue = overdueOccurrences(input.activities, 7, now);
  if (overdue.length) {
    out.push({
      id: 'overdue',
      tone: 'warning',
      title: `${overdue.length} aktivitas belum ditandai selesai`,
      message: overdue
        .slice(0, 3)
        .map((o) => o.activity.title)
        .join(', ') + (overdue.length > 3 ? ', …' : ''),
      link: '/budidaya/kalender',
    });
  }

  for (const { data, summary } of input.cycles) {
    if (!summary.isActive) continue;
    const c = data.cycle;
    const pn = pondName.get(c.pondId) ?? 'kolam';

    // 2. Target panen mendekat / terlewati.
    if (summary.daysToTarget !== undefined) {
      if (summary.daysToTarget < 0) {
        out.push({ id: `late-${c.id}`, tone: 'info', title: `${c.name}: target panen sudah lewat ${-summary.daysToTarget} hari`, message: 'Perbarui status siklus atau target panen bila jadwal berubah.', link: `/budidaya/siklus/${c.id}` });
      } else if (summary.daysToTarget <= 7) {
        out.push({ id: `soon-${c.id}`, tone: 'info', title: `${c.name}: target panen ${summary.daysToTarget === 0 ? 'hari ini' : `${summary.daysToTarget} hari lagi`}`, message: `Siapkan pembeli, alat panen, dan lakukan sampling di ${pn}.`, link: `/budidaya/siklus/${c.id}` });
      }
    }

    // 3. Kematian 3 hari terakhir.
    const recentDead = data.mortality.filter((m) => daysBetween(m.date, now) <= 2 && m.date <= now).reduce((s, m) => s + m.count, 0);
    const base = summary.population + recentDead;
    if (recentDead > 0 && base > 0) {
      const pct = (recentDead / base) * 100;
      out.push({
        id: `dead-${c.id}`,
        tone: pct >= 1 ? 'danger' : 'warning',
        title: `${c.name}: ${formatNumber(recentDead, 0)} ikan mati dalam 3 hari terakhir`,
        message: `Sekitar ${formatNumber(pct, 1)}% dari populasi tercatat. Periksa kualitas air dan perilaku ikan.`,
        link: `/budidaya/kematian`,
      });
    }

    // 4. Belum ada sampling 14 hari (setelah 14 hari pemeliharaan).
    if (summary.doc >= 14) {
      const last = summary.latestSamplingDate;
      if (!last || daysBetween(last, now) > 14) {
        out.push({ id: `smp-${c.id}`, tone: 'info', title: `${c.name}: waktunya sampling`, message: last ? `Sampling terakhir ${daysBetween(last, now)} hari lalu.` : 'Belum ada sampling. Sampling membantu menyesuaikan jumlah pakan.', link: '/budidaya/sampling' });
      }
    }
  }

  // 5. Catatan air terbaru per kolam.
  const latestByPond = new Map<string, WaterQualityRecord>();
  for (const w of input.water) {
    const cur = latestByPond.get(w.pondId);
    if (!cur || w.date > cur.date || (w.date === cur.date && (w.time || '') > (cur.time || ''))) latestByPond.set(w.pondId, w);
  }
  for (const [pondId, w] of latestByPond) {
    if (daysBetween(w.date, now) > 7) continue;
    const bad = WATER_PARAMS.filter((p) => {
      const st = checkRange(w[p.key], input.ranges[p.key]);
      return st === 'rendah' || st === 'tinggi';
    });
    const visual = w.condition === 'buruk' || w.smell === 'busuk';
    if (bad.length || visual) {
      out.push({
        id: `water-${pondId}`,
        tone: 'danger',
        title: `${pondName.get(pondId) ?? 'Kolam'}: kondisi air perlu perhatian`,
        message: bad.length ? `${bad.map((p) => p.short).join(', ')} di luar rentang referensi (${w.date === now ? 'hari ini' : `dicatat ${daysBetween(w.date, now)} hari lalu`}).` : 'Dicatat berbau busuk atau berkondisi buruk.',
        link: '/budidaya/air',
      });
    }
  }

  // 6. Kolam dengan siklus aktif tanpa cek air 7 hari.
  const activePonds = new Set(input.cycles.filter((c) => c.summary.isActive && c.summary.doc >= 3).map((c) => c.data.cycle.pondId));
  for (const pid of activePonds) {
    const w = latestByPond.get(pid);
    if (!w || w.date < addDays(now, -7)) {
      out.push({ id: `nowater-${pid}`, tone: 'info', title: `${pondName.get(pid) ?? 'Kolam'}: belum ada catatan air minggu ini`, message: 'Catat minimal suhu, warna, dan bau air secara rutin.', link: '/budidaya/air' });
    }
  }

  const rank = { danger: 0, warning: 1, info: 2 } as const;
  return out.sort((a, b) => rank[a.tone] - rank[b.tone]);
}
