import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BellOff, CalendarDays, ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Banner, Button, Card, EmptyState, IconButton, KV, Section } from '../../components/ui';
import { ConfirmDialog, Sheet } from '../../components/Sheet';
import { ActivityForm } from '../../forms/ActivityForm';
import { useAutoOpen } from '../../hooks/useAutoOpen';
import { useActivities, useNameMaps } from '../../hooks/data';
import { deleteActivity, occurrencesBetween, overdueOccurrences, toggleOccurrence, type Occurrence } from '../../services/activities';
import { notificationPermission, type PermissionState } from '../../services/notifications';
import { ACTIVITY_TYPES, REPEAT_OPTIONS, labelOf } from '../../constants/options';
import { addDays, DAYS_SHORT, formatDate, isValidISODate, MONTHS, toISODate, today } from '../../utils/dates';
import { useSettings } from '../../utils/settings';
import { toast } from '../../utils/toast';
import { cx } from '../../utils/cx';
import { OccurrenceList } from '../home/TodayActivities';
import type { FarmingActivity } from '../../models/types';

export default function CalendarPage() {
  const [params] = useSearchParams();
  const activities = useActivities();
  const names = useNameMaps();
  const settings = useSettings();
  const init = params.get('tanggal');
  const [selected, setSelected] = useState(init && isValidISODate(init) ? init : today());
  const [month, setMonth] = useState(() => {
    const d = new Date(selected);
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const [form, setForm] = useState<{ open: boolean; activity?: FarmingActivity }>({ open: false });
  const [autoOpen, setAutoOpen] = useAutoOpen();
  useEffect(() => {
    if (autoOpen) {
      setForm({ open: true });
      setAutoOpen(false);
    }
  }, [autoOpen, setAutoOpen]);
  const [detail, setDetail] = useState<Occurrence | null>(null);
  const [del, setDel] = useState<Occurrence | null>(null);
  const [perm, setPerm] = useState<PermissionState>('unsupported');
  useEffect(() => {
    notificationPermission().then(setPerm);
  }, []);

  const grid = useMemo(() => {
    const first = new Date(month.y, month.m, 1);
    const offset = (first.getDay() + 6) % 7; // Senin pertama
    const start = addDays(toISODate(first), -offset);
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [month]);

  const occ = useMemo(() => occurrencesBetween(activities ?? [], grid[0], grid[41]), [activities, grid]);
  const byDate = useMemo(() => {
    const m = new Map<string, Occurrence[]>();
    for (const o of occ) m.set(o.date, [...(m.get(o.date) ?? []), o]);
    return m;
  }, [occ]);
  const dayList = useMemo(() => occurrencesBetween(activities ?? [], selected, selected), [activities, selected]);
  const overdue = useMemo(() => overdueOccurrences(activities ?? [], 7), [activities]);
  const now = today();

  const shift = (d: number) => setMonth(({ y, m }) => {
    const nm = m + d;
    return { y: y + Math.floor(nm / 12), m: ((nm % 12) + 12) % 12 };
  });

  const a = detail?.activity;
  return (
    <div className="stack">
      <PageHeader title="Kalender budidaya" back="/budidaya" />
      {perm === 'denied' && settings.notificationsEnabled && <Banner tone="warning" icon={<BellOff size={18} />}>Izin notifikasi ditolak. Aktivitas tetap tampil di kalender, tetapi pengingat tidak akan muncul. Izinkan di Pengaturan Android → Aplikasi → Ternak Lele.</Banner>}

      <Card>
        <div className="row-between">
          <IconButton label="Bulan sebelumnya" onClick={() => shift(-1)}>
            <ChevronLeft size={22} />
          </IconButton>
          <div className="title">
            {MONTHS[month.m]} {month.y}
          </div>
          <IconButton label="Bulan berikutnya" onClick={() => shift(1)}>
            <ChevronRight size={22} />
          </IconButton>
        </div>
        <div className="cal-grid mt-2">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => (
            <div key={d} className="cal-dow">
              {DAYS_SHORT[d]}
            </div>
          ))}
          {grid.map((d) => {
            const list = byDate.get(d) ?? [];
            const inMonth = Number(d.slice(5, 7)) - 1 === month.m;
            return (
              <button key={d} type="button" className={cx('cal-day', !inMonth && 'other', d === now && 'today', d === selected && 'selected')} onClick={() => setSelected(d)} aria-label={`${formatDate(d)}, ${list.length} aktivitas`}>
                {Number(d.slice(8))}
                <span className="cal-dots">
                  {list.slice(0, 3).map((o, i) => (
                    <span key={i} className={o.done ? undefined : d < now ? 'pending' : undefined} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
        {(month.m !== new Date().getMonth() || month.y !== new Date().getFullYear()) && (
          <Button variant="ghost" size="sm" block onClick={() => (setMonth({ y: new Date().getFullYear(), m: new Date().getMonth() }), setSelected(now))}>
            Kembali ke hari ini
          </Button>
        )}
      </Card>

      <Section title={formatDate(selected, { weekday: true })} action="Tambah" onAction={() => setForm({ open: true })}>
        {dayList.length ? (
          <OccurrenceList occurrences={dayList} onOpen={setDetail} />
        ) : (
          <EmptyState icon={<CalendarDays size={24} />} title="Tidak ada aktivitas" message="Ketuk Tambah untuk menjadwalkan aktivitas pada tanggal ini." />
        )}
      </Section>

      {overdue.length > 0 && (
        <Section title="Belum ditandai selesai (7 hari terakhir)">
          <OccurrenceList occurrences={overdue} onOpen={setDetail} />
        </Section>
      )}

      <button type="button" className="fab no-nav" onClick={() => setForm({ open: true })}>
        <Plus size={20} /> Aktivitas
      </button>

      <ActivityForm open={form.open} onClose={() => setForm({ open: false })} activity={form.activity} date={form.activity ? undefined : selected} />

      <Sheet
        open={!!detail}
        onClose={() => setDetail(null)}
        title={a?.title ?? ''}
        footer={
          a && (
            <div className="row">
              <Button variant="danger-soft" icon={<Trash2 size={18} />} onClick={() => (setDel(detail), setDetail(null))}>
                Hapus
              </Button>
              <Button variant="secondary" icon={<Pencil size={18} />} onClick={() => (setForm({ open: true, activity: a }), setDetail(null))}>
                Edit
              </Button>
              <Button
                block
                onClick={async () => {
                  await toggleOccurrence(a.id, detail!.date, !detail!.done);
                  toast(detail!.done ? 'Ditandai belum selesai' : 'Aktivitas selesai');
                  setDetail(null);
                }}
              >
                {detail?.done ? 'Batal selesai' : 'Selesai'}
              </Button>
            </div>
          )
        }
      >
        {a && detail && (
          <div>
            <KV k="Tanggal" v={formatDate(detail.date, { weekday: true })} />
            <KV k="Jam" v={a.time || '—'} />
            <KV k="Jenis" v={labelOf(ACTIVITY_TYPES, a.type)} />
            <KV k="Pengulangan" v={REPEAT_OPTIONS.find((r) => r.value === a.repeatEveryDays)?.label ?? `Setiap ${a.repeatEveryDays} hari`} />
            {a.repeatUntil && <KV k="Berulang sampai" v={formatDate(a.repeatUntil)} />}
            <KV k="Pengingat" v={a.reminder ? 'Aktif' : 'Tidak'} />
            {a.pondId && <KV k="Kolam" v={names?.pond.get(a.pondId)?.name ?? '—'} />}
            {a.cycleId && <KV k="Siklus" v={names?.cycle.get(a.cycleId)?.name ?? '—'} />}
            {a.notes && <p className="small subtle mt-2">{a.notes}</p>}
          </div>
        )}
      </Sheet>

      <ConfirmDialog
        open={!!del}
        title="Hapus aktivitas?"
        message={del?.activity.repeatEveryDays ? 'Aktivitas ini berulang. Hapus hanya tanggal ini, atau seluruh jadwal beserta pengingatnya?' : 'Aktivitas dan pengingatnya akan dihapus.'}
        danger
        confirmLabel={del?.activity.repeatEveryDays ? 'Hapus semua' : 'Hapus'}
        onCancel={() => setDel(null)}
        onConfirm={async () => {
          await deleteActivity(del!.activity.id);
          toast('Aktivitas dihapus');
          setDel(null);
        }}
      >
        {del?.activity.repeatEveryDays ? (
          <Button
            variant="secondary"
            block
            onClick={async () => {
              await deleteActivity(del.activity.id, del.date);
              toast('Tanggal ini dihapus dari jadwal');
              setDel(null);
            }}
          >
            Hapus hanya {formatDate(del.date)}
          </Button>
        ) : null}
      </ConfirmDialog>
    </div>
  );
}
