import type { CycleData } from '../../services/analytics';
import { CYCLE_STATUSES, STOCK_TYPES, labelOf } from '../../constants/options';
import { formatDate, today } from '../../utils/dates';
import { formatKg, formatNumber } from '../../utils/format';
import { cx } from '../../utils/cx';

interface Event {
  date: string;
  order: number;
  title: string;
  sub?: string;
  kind: 'status' | 'water' | 'warning' | 'danger' | 'future' | 'normal';
}

/** Timeline perjalanan siklus: perubahan status dan peristiwa penting dari catatan. */
export function CycleTimeline({ data }: { data: CycleData }) {
  const c = data.cycle;
  const events: Event[] = [];
  c.statusHistory.forEach((h, i) => events.push({ date: h.date, order: i, title: labelOf(CYCLE_STATUSES, h.status), sub: h.note, kind: 'status' }));
  const firstFeed = [...data.feedings].sort((a, b) => a.date.localeCompare(b.date))[0];
  if (firstFeed) events.push({ date: firstFeed.date, order: 100, title: 'Pemberian pakan pertama', sub: formatKg(firstFeed.amountKg), kind: 'normal' });
  for (const sm of data.samplings) events.push({ date: sm.date, order: 200, title: 'Sampling', sub: `${formatNumber(sm.sampleWeightG / sm.sampleCount, 1)} g/ekor`, kind: 'water' });
  for (const st of data.stock) events.push({ date: st.date, order: 250, title: labelOf(STOCK_TYPES, st.type), sub: `${formatNumber(st.count, 0)} ekor`, kind: 'normal' });
  for (const m of data.mortality) if (m.count >= 10) events.push({ date: m.date, order: 300, title: 'Kematian', sub: `${formatNumber(m.count, 0)} ekor${m.suspectedCause ? ` · ${m.suspectedCause}` : ''}`, kind: 'danger' });
  for (const h of data.harvests) events.push({ date: h.date, order: 400, title: h.isFinal ? 'Panen terakhir' : 'Panen', sub: `${formatKg(h.totalWeightKg)}${h.buyer ? ` · ${h.buyer}` : ''}`, kind: 'warning' });
  if (c.targetHarvestDate && c.targetHarvestDate > today() && !['selesai', 'dibatalkan'].includes(c.status)) {
    events.push({ date: c.targetHarvestDate, order: 999, title: 'Target panen (perkiraan)', sub: c.targetWeightG ? `Target ${formatNumber(c.targetWeightG)} g/ekor` : undefined, kind: 'future' });
  }
  events.sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order);
  return (
    <div className="timeline">
      {events.map((e, i) => (
        <div key={i} className={cx('tl-item', e.kind !== 'normal' && e.kind)}>
          <div className="tiny subtle">{formatDate(e.date)}</div>
          <div className="bold small">{e.title}</div>
          {e.sub && <div className="tiny subtle">{e.sub}</div>}
        </div>
      ))}
    </div>
  );
}
