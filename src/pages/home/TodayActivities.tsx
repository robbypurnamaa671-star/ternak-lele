import { Bell, Check, Plus } from 'lucide-react';
import type { Occurrence } from '../../services/activities';
import { toggleOccurrence } from '../../services/activities';
import { ActivityIcon, activityTone } from '../../components/ActivityIcon';
import { ACTIVITY_TYPES, labelOf } from '../../constants/options';
import { useNameMaps } from '../../hooks/data';
import { toastError } from '../../utils/toast';
import { cx } from '../../utils/cx';

/** Daftar kemunculan aktivitas dengan tombol tandai selesai. */
export function OccurrenceList({ occurrences, onOpen }: { occurrences: Occurrence[]; onOpen?: (o: Occurrence) => void }) {
  const names = useNameMaps();
  return (
    <div className="list">
      {occurrences.map((o) => {
        const a = o.activity;
        const pond = a.pondId ? names?.pond.get(a.pondId)?.name : undefined;
        return (
          <div key={`${a.id}-${o.date}`} className="list-item">
            <button
              type="button"
              className={cx('li-icon', activityTone(a.type))}
              aria-label={o.done ? 'Tandai belum selesai' : 'Tandai selesai'}
              style={{ border: 0, background: o.done ? 'var(--primary)' : undefined, color: o.done ? '#fff' : undefined }}
              onClick={() => toggleOccurrence(a.id, o.date, !o.done).catch((e) => toastError(e))}
            >
              {o.done ? <Check size={20} /> : <ActivityIcon type={a.type} />}
            </button>
            <button type="button" className="grow" style={{ border: 0, background: 'none', textAlign: 'left', padding: 0 }} onClick={() => onOpen?.(o)}>
              <span className="li-title" style={{ display: 'block', textDecoration: o.done ? 'line-through' : undefined, opacity: o.done ? 0.6 : 1 }}>
                {a.title}
              </span>
              <span className="li-sub" style={{ display: 'block' }}>
                {[a.time, labelOf(ACTIVITY_TYPES, a.type), pond].filter(Boolean).join(' · ')}
              </span>
            </button>
            {a.reminder && <Bell size={15} className="subtle" aria-label="Pengingat aktif" />}
          </div>
        );
      })}
    </div>
  );
}

export function TodayActivities({ occurrences, onAdd }: { occurrences: Occurrence[]; onAdd: () => void }) {
  const done = occurrences.filter((o) => o.done).length;
  if (!occurrences.length) {
    return (
      <div className="empty" style={{ padding: 18 }}>
        <p style={{ marginTop: 0 }}>Belum ada aktivitas terjadwal hari ini. Jadwalkan pemberian pakan, cek air, atau pembersihan kolam agar rutinitas tidak terlewat.</p>
        <button type="button" className="btn btn-soft sm mt-3" onClick={onAdd}>
          <Plus size={16} /> Jadwalkan aktivitas
        </button>
      </div>
    );
  }
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="row-between small">
        <span className="subtle">
          {done} dari {occurrences.length} selesai
        </span>
        <button type="button" className="btn btn-ghost sm" onClick={onAdd} style={{ minHeight: 32, padding: '0 4px' }}>
          <Plus size={16} /> Tambah
        </button>
      </div>
      <OccurrenceList occurrences={occurrences} />
    </div>
  );
}
