import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookOpen, CalendarDays, Droplets, Fish, Layers, Lightbulb, Plus, Scale, Settings, Skull, Wallet, Waves, Wheat, Wind } from 'lucide-react';
import { db } from '../../db/db';
import { Badge, Banner, Card, EmptyState, Section, StatCard } from '../../components/ui';
import { useActivities, useAllCycleSummaries, useProfile } from '../../hooks/data';
import { occurrencesBetween } from '../../services/activities';
import { computeAlerts } from '../../services/alerts';
import { useSettings } from '../../utils/settings';
import { addDays, dayIndex, formatDate, formatDateShort, greeting, today } from '../../utils/dates';
import { formatEkor, formatKg, formatNumber, formatRupiahShort } from '../../utils/format';
import { tipOfDay, TIP_KINDS } from '../../content/tips';
import { ActivityForm } from '../../forms/ActivityForm';
import { TodayActivities } from './TodayActivities';
import { CycleProgressCard } from './CycleProgressCard';
import { RecentActivity } from './RecentActivity';
import { IconButton } from '../../components/ui';

export function Home() {
  const navigate = useNavigate();
  const settings = useSettings();
  const profile = useProfile();
  const summaries = useAllCycleSummaries();
  const activities = useActivities();
  const ponds = useLiveQuery(() => db.ponds.toArray(), []);
  const water = useLiveQuery(() => db.water.where('date').aboveOrEqual(addDays(today(), -30)).toArray(), []);
  const [addActivity, setAddActivity] = useState(false);

  const now = today();
  const active = useMemo(() => (summaries ?? []).filter((s) => s.summary.isActive), [summaries]);
  const activePonds = (ponds ?? []).filter((p) => !p.archived);

  const stats = useMemo(() => {
    const fish = active.reduce((s, c) => s + c.summary.population, 0);
    const feed = active.reduce((s, c) => s + c.summary.totalFeedKg, 0);
    const expense = active.reduce((s, c) => s + c.summary.expenseTotal, 0);
    const estKg = active.reduce((s, c) => s + (c.summary.estimatedHarvestKg ?? 0), 0);
    const hasEst = active.some((c) => c.summary.estimatedHarvestKg !== undefined);
    const next = active
      .map((c) => c.data.cycle.targetHarvestDate)
      .filter((d): d is string => !!d && d >= now)
      .sort()[0];
    return { fish, feed, expense, estKg, hasEst, next };
  }, [active, now]);

  const todays = useMemo(() => occurrencesBetween(activities ?? [], now, now), [activities, now]);
  const alerts = useMemo(
    () => (summaries && ponds && water && activities ? computeAlerts({ cycles: summaries, ponds, water, activities, ranges: settings.waterRanges }) : []),
    [summaries, ponds, water, activities, settings.waterRanges],
  );
  const tip = tipOfDay(dayIndex());

  const loading = !summaries || !ponds || !activities;
  const name = profile?.farmerName?.trim();

  return (
    <div className="stack-lg">
      <header className="row-between" style={{ minHeight: 52 }}>
        <div>
          <div className="small subtle">{formatDate(now, { weekday: true })}</div>
          <h1 className="title-lg">
            {greeting()}
            {name ? `, ${name}` : ''}
          </h1>
        </div>
        <div className="row" style={{ gap: 4 }}>
          <IconButton label="Kalender" onClick={() => navigate('/budidaya/kalender')} filled>
            <CalendarDays size={20} />
          </IconButton>
          <IconButton label="Pengaturan" onClick={() => navigate('/pengaturan')} filled>
            <Settings size={20} />
          </IconButton>
        </div>
      </header>

      {!loading && activePonds.length === 0 ? (
        <div className="card-hero">
          <div className="title-lg">Mulai budidaya lele Anda</div>
          <p className="subtle mt-1">Tambahkan kolam pertama, lalu buat siklus budidaya untuk mulai mencatat. Belum siap? Pelajari dasar-dasarnya dulu.</p>
          <div className="row mt-3 wrap">
            <button type="button" className="btn sm" style={{ background: '#fff', color: 'var(--primary)' }} onClick={() => navigate('/budidaya/kolam?tambah=1')}>
              <Plus size={18} /> Tambah kolam
            </button>
            <button type="button" className="btn sm" style={{ background: 'rgba(255,255,255,.16)', color: '#fff' }} onClick={() => navigate('/belajar')}>
              <BookOpen size={18} /> Mulai belajar
            </button>
          </div>
        </div>
      ) : (
        !loading && (
          <section>
            <div className="grid-2">
              <StatCard icon={<Layers size={17} />} label="Kolam dikelola" value={formatNumber(activePonds.length, 0)} sub={`${active.length} siklus aktif`} onClick={() => navigate('/budidaya/kolam')} />
              <StatCard icon={<Fish size={17} />} label="Ikan dipelihara" value={active.length ? formatNumber(stats.fish, 0) : '—'} sub={active.length ? 'ekor, menurut catatan' : 'Belum ada siklus aktif'} onClick={() => navigate('/budidaya/siklus')} />
              <StatCard icon={<Wheat size={17} />} label="Pakan terpakai" value={active.length ? formatKg(stats.feed) : '—'} sub="siklus berjalan" onClick={() => navigate('/budidaya/pakan')} />
              <StatCard icon={<CalendarDays size={17} />} label="Target panen terdekat" value={stats.next ? formatDateShort(stats.next) : '—'} sub={stats.next ? 'target, bukan kepastian' : 'Isi target di siklus'} tone="water" />
              <StatCard icon={<Wallet size={17} />} label="Pengeluaran siklus" value={active.length ? formatRupiahShort(stats.expense) : '—'} sub="transaksi tercatat" tone="warning" onClick={() => navigate('/keuangan')} />
              <StatCard icon={<Scale size={17} />} label="Estimasi hasil panen" value={stats.hasEst ? formatKg(stats.estKg, 0) : '—'} sub={stats.hasEst ? 'populasi × target berat' : 'Isi target berat panen'} onClick={() => navigate('/panen')} />
            </div>
          </section>
        )
      )}

      {alerts.length > 0 && (
        <Section title="Peringatan">
          <div className="stack" style={{ gap: 8 }}>
            {alerts.slice(0, 5).map((a) => (
              <div key={a.id} role={a.link ? 'button' : undefined} onClick={a.link ? () => navigate(a.link!) : undefined} style={{ cursor: a.link ? 'pointer' : undefined }}>
                <Banner tone={a.tone} title={a.title}>
                  {a.message}
                </Banner>
              </div>
            ))}
            {alerts.length > 5 && <div className="small subtle">+{alerts.length - 5} peringatan lain</div>}
          </div>
        </Section>
      )}

      <Section title="Aktivitas hari ini" action="Kalender" onAction={() => navigate('/budidaya/kalender')}>
        <TodayActivities occurrences={todays} onAdd={() => setAddActivity(true)} />
      </Section>

      <Section title="Catat cepat">
        <div className="grid-3">
          {[
            { icon: Wheat, label: 'Pakan', to: '/budidaya/pakan?tambah=1' },
            { icon: Droplets, label: 'Air', to: '/budidaya/air?tambah=1' },
            { icon: Scale, label: 'Sampling', to: '/budidaya/sampling?tambah=1' },
            { icon: Skull, label: 'Kematian', to: '/budidaya/kematian?tambah=1' },
            { icon: Waves, label: 'Panen', to: '/panen?tambah=1' },
            { icon: Wallet, label: 'Transaksi', to: '/keuangan?tambah=1' },
          ].map((q) => (
            <button key={q.label} type="button" className="stat" style={{ border: 0, alignItems: 'center', padding: '12px 6px' }} onClick={() => navigate(q.to)}>
              <span className="stat-icon" style={{ marginBottom: 4 }}>
                <q.icon size={18} />
              </span>
              <span className="small bold">{q.label}</span>
            </button>
          ))}
        </div>
      </Section>

      {active.length > 0 && (
        <Section title="Ringkasan budidaya" action="Semua siklus" onAction={() => navigate('/budidaya/siklus')}>
          <div className="stack">
            {active.slice(0, 3).map((c) => (
              <CycleProgressCard key={c.data.cycle.id} data={c.data} summary={c.summary} pondName={ponds?.find((p) => p.id === c.data.cycle.pondId)?.name} />
            ))}
          </div>
        </Section>
      )}

      {settings.showDailyTip && (
        <Section title="Tips hari ini">
          <Card className="card-water" onClick={() => navigate('/belajar/tips')}>
            <div className="row" style={{ alignItems: 'flex-start' }}>
              <span className="text-water" style={{ marginTop: 2 }}>
                <Lightbulb size={20} />
              </span>
              <div className="grow">
                <Badge tone="blue">{TIP_KINDS.find((k) => k.value === tip.kind)?.label}</Badge>
                <p className="mt-1" style={{ lineHeight: 1.55 }}>
                  {tip.text}
                </p>
              </div>
            </div>
          </Card>
        </Section>
      )}

      <Section title="Aktivitas terakhir">
        <RecentActivity />
      </Section>

      {!loading && active.length === 0 && activePonds.length > 0 && (
        <EmptyState
          icon={<Wind size={26} />}
          title="Belum ada siklus aktif"
          message="Buat siklus budidaya untuk mulai mencatat benih, pakan, dan pertumbuhan."
          action={
            <button type="button" className="btn btn-primary sm" onClick={() => navigate('/budidaya/siklus?tambah=1')}>
              <Plus size={18} /> Buat siklus
            </button>
          }
        />
      )}
      <div className="tiny subtle" style={{ textAlign: 'center' }}>
        Ikan dipelihara: {active.length ? formatEkor(stats.fish) : '—'} · Semua angka dihitung dari catatan Anda.
      </div>

      <ActivityForm open={addActivity} onClose={() => setAddActivity(false)} />
    </div>
  );
}
