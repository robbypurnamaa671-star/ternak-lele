import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Droplets, FileText, Fish, Flag, MoreVertical, Pencil, RefreshCcw, Scale, Skull, Trash2, Users, Waves, Wheat } from 'lucide-react';
import { db } from '../../db/db';
import { PageHeader } from '../../components/PageHeader';
import { Banner, Button, Card, EmptyState, IconButton, KV, List, ListItem, Loading, Section, Segmented, StatCard } from '../../components/ui';
import { ConfirmDialog, Sheet } from '../../components/Sheet';
import { CheckRow } from '../../components/form';
import { Chart, type Series } from '../../components/Chart';
import { CycleForm } from '../../forms/CycleForm';
import { StatusForm, StockForm } from '../../forms/SmallForms';
import { FeedingForm } from '../../forms/FeedingForm';
import { WaterForm } from '../../forms/WaterForm';
import { SamplingForm } from '../../forms/SamplingForm';
import { MortalityForm } from '../../forms/MortalityForm';
import { HarvestForm } from '../../forms/HarvestForm';
import { useCycleData, usePond } from '../../hooks/data';
import { deleteCycle } from '../../services/cycles';
import { groupByDate } from '../../services/analytics';
import { CYCLE_STATUSES, labelOf } from '../../constants/options';
import { speciesName } from '../../constants/species';
import { formatDate, formatDateShort, today } from '../../utils/dates';
import { formatEkor, formatKg, formatNumber, formatPercent, formatRupiah } from '../../utils/format';
import { toast, toastError } from '../../utils/toast';
import { FeedingList, HarvestList, MortalityList, SamplingList, StockList, WaterList } from './RecordLists';
import { CycleTimeline } from './CycleTimeline';

type Tab = 'ringkasan' | 'pakan' | 'air' | 'sampling' | 'kematian' | 'panen';
type FormKind = 'pakan' | 'air' | 'sampling' | 'kematian' | 'panen' | 'stok' | null;

export default function CycleDetail() {
  const { cycleId } = useParams();
  const navigate = useNavigate();
  const res = useCycleData(cycleId);
  const pond = usePond(res?.data.cycle.pondId);
  const water = useLiveQuery(async () => (cycleId ? (await db.water.where('cycleId').equals(cycleId).toArray()).sort((a, b) => b.date.localeCompare(a.date)) : []), [cycleId]);
  const [tab, setTab] = useState<Tab>('ringkasan');
  const [menu, setMenu] = useState(false);
  const [edit, setEdit] = useState(false);
  const [status, setStatus] = useState(false);
  const [form, setForm] = useState<FormKind>(null);
  const [confirm, setConfirm] = useState(false);
  const [delFinance, setDelFinance] = useState(false);
  const [busy, setBusy] = useState(false);

  const sorted = useMemo(() => {
    if (!res) return null;
    const d = (x: { date: string; createdAt: number }, y: { date: string; createdAt: number }) => y.date.localeCompare(x.date) || y.createdAt - x.createdAt;
    return {
      feedings: [...res.data.feedings].sort(d),
      samplings: [...res.data.samplings].sort(d),
      mortality: [...res.data.mortality].sort(d),
      harvests: [...res.data.harvests].sort(d),
      stock: [...res.data.stock].sort(d),
    };
  }, [res]);

  const growthChart = useMemo(() => {
    if (!res) return null;
    const pts = [...res.data.samplings].sort((a, b) => a.date.localeCompare(b.date));
    if (!pts.length) return null;
    const labels = pts.map((p) => formatDateShort(p.date));
    const series: Series[] = [{ label: 'Berat rata-rata', data: pts.map((p) => Math.round((p.sampleWeightG / p.sampleCount) * 10) / 10), color: '#43A66B', fill: true }];
    if (res.data.cycle.targetWeightG) series.push({ label: 'Target', data: pts.map(() => res.data.cycle.targetWeightG!), color: '#E9A23B', dashed: true });
    return { labels, series };
  }, [res]);

  const feedChart = useMemo(() => {
    if (!res || !res.data.feedings.length) return null;
    const g = groupByDate(res.data.feedings, (f) => f.date, (f) => f.amountKg);
    const entries = [...g.entries()].slice(-30);
    return { labels: entries.map(([d]) => formatDateShort(d)), series: [{ label: 'Pakan (kg)', data: entries.map(([, v]) => Math.round(v * 100) / 100), color: '#176B45' }] };
  }, [res]);

  if (res === undefined || !sorted) return <Loading />;
  if (res === null) {
    return (
      <div>
        <PageHeader title="Siklus" back="/budidaya/siklus" />
        <EmptyState icon={<RefreshCcw size={26} />} title="Siklus tidak ditemukan" message="Siklus ini mungkin sudah dihapus." />
      </div>
    );
  }
  const { data, summary: s } = res;
  const c = data.cycle;

  return (
    <div className="stack">
      <PageHeader
        title={c.name}
        subtitle={`${pond?.name ?? 'Kolam'} · ${speciesName(c.speciesId)}`}
        back="/budidaya/siklus"
        actions={
          <IconButton label="Menu siklus" onClick={() => setMenu(true)}>
            <MoreVertical size={22} />
          </IconButton>
        }
      />

      <div className="card-hero">
        <div className="row-between">
          <div>
            <div className="small subtle">Status</div>
            <div className="title-lg">{labelOf(CYCLE_STATUSES, c.status)}</div>
          </div>
          <button type="button" className="btn sm" style={{ background: 'rgba(255,255,255,.18)', color: '#fff' }} onClick={() => setStatus(true)}>
            <Flag size={16} /> Ubah status
          </button>
        </div>
        <div className="grid-3 mt-3">
          <div>
            <div className="tiny subtle">Hari ke-</div>
            <div className="title num">{s.doc}</div>
          </div>
          <div>
            <div className="tiny subtle">Mulai</div>
            <div className="title">{formatDateShort(c.startDate)}</div>
          </div>
          <div>
            <div className="tiny subtle">Target panen</div>
            <div className="title">{c.targetHarvestDate ? formatDateShort(c.targetHarvestDate) : '—'}</div>
          </div>
        </div>
        {s.daysToTarget !== undefined && s.isActive && (
          <div className="small subtle mt-2">{s.daysToTarget >= 0 ? `${s.daysToTarget} hari menuju target (perkiraan)` : `Target terlewati ${-s.daysToTarget} hari — status tidak berubah otomatis`}</div>
        )}
      </div>

      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: 520 }}>
          <Segmented
            options={[
              { value: 'ringkasan', label: 'Ringkasan' },
              { value: 'pakan', label: 'Pakan' },
              { value: 'air', label: 'Air' },
              { value: 'sampling', label: 'Sampling' },
              { value: 'kematian', label: 'Mati' },
              { value: 'panen', label: 'Panen' },
            ]}
            value={tab}
            onChange={setTab}
          />
        </div>
      </div>

      {tab === 'ringkasan' && (
        <div className="stack-lg">
          <div className="grid-3">
            {[
              { icon: Wheat, label: 'Pakan', k: 'pakan' as const },
              { icon: Droplets, label: 'Air', k: 'air' as const },
              { icon: Scale, label: 'Sampling', k: 'sampling' as const },
              { icon: Skull, label: 'Kematian', k: 'kematian' as const },
              { icon: Waves, label: 'Panen', k: 'panen' as const },
              { icon: Users, label: 'Populasi', k: 'stok' as const },
            ].map((q) => (
              <button key={q.k} type="button" className="stat" style={{ border: 0, alignItems: 'center', padding: '10px 4px' }} onClick={() => setForm(q.k)}>
                <span className="stat-icon" style={{ marginBottom: 2 }}>
                  <q.icon size={17} />
                </span>
                <span className="small bold">+ {q.label}</span>
              </button>
            ))}
          </div>

          <div className="grid-2">
            <StatCard icon={<Fish size={17} />} label="Populasi tercatat" value={formatNumber(s.population, 0)} sub={`dari ${formatEkor(s.stocked + s.added)} ditebar`} />
            <StatCard icon={<Scale size={17} />} label="Berat rata-rata" value={s.latestAvgWeightG ? `${formatNumber(s.latestAvgWeightG, 1)} g` : '—'} sub={s.latestSamplingDate ? `sampling ${formatDateShort(s.latestSamplingDate)}` : 'Belum ada sampling'} />
            <StatCard icon={<Scale size={17} />} label="Estimasi biomassa" value={s.biomassKg !== undefined ? formatKg(s.biomassKg) : '—'} sub="populasi × berat rata-rata" tone="water" />
            <StatCard icon={<Wheat size={17} />} label="Total pakan" value={formatKg(s.totalFeedKg)} sub={s.feedCostEstimate ? `±${formatRupiah(s.feedCostEstimate)}` : 'Isi harga pakan untuk biaya'} />
            <StatCard icon={<Skull size={17} />} label="Kematian" value={formatNumber(s.dead, 0)} sub={s.mortalityPct !== undefined ? `${formatPercent(s.mortalityPct)} dari tebar` : undefined} tone="danger" />
            <StatCard icon={<Waves size={17} />} label="Dipanen" value={formatKg(s.harvestKg)} sub={s.harvestedCount ? `${formatEkor(s.harvestedCount)}${s.harvestedCountEstimated ? ' (sebagian estimasi)' : ''}` : 'Belum panen'} />
          </div>

          <Card>
            <div className="title mb-2">Indikator efisiensi</div>
            <KV k="FCR (estimasi)" v={s.fcr !== undefined ? formatNumber(s.fcr, 2) : '—'} />
            <KV k="Survival rate (SR)" v={s.survivalPct !== undefined ? formatPercent(s.survivalPct) : '—'} />
            <KV k="Estimasi hasil panen" v={s.estimatedHarvestKg !== undefined ? formatKg(s.estimatedHarvestKg) : '—'} />
            <p className="tiny subtle mt-2">
              FCR = total pakan ÷ (biomassa sekarang + dipanen − biomassa awal). SR = (ditebar − mati) ÷ ditebar. Estimasi panen = populasi × target berat. {s.fcrNote ?? ''} Semua nilai adalah estimasi dari catatan Anda.
            </p>
          </Card>

          {growthChart && (
            <Section title="Perkembangan berat (g/ekor)">
              <Card>
                <Chart type="line" labels={growthChart.labels} series={growthChart.series} unit="g" />
              </Card>
            </Section>
          )}
          {feedChart && (
            <Section title="Pakan harian (kg)">
              <Card>
                <Chart type="bar" labels={feedChart.labels} series={feedChart.series} unit="kg" />
              </Card>
            </Section>
          )}

          <Section title="Keuangan siklus" action="Laporan" onAction={() => navigate(`/laporan/${c.id}`)}>
            <Card>
              <KV k="Pengeluaran operasional" v={formatRupiah(s.expenseOperational)} />
              <KV k="Pengeluaran investasi" v={formatRupiah(s.expenseInvestment)} />
              <KV k="Pemasukan" v={formatRupiah(s.incomeTotal)} />
              <KV k="Laba/rugi tercatat" v={<span className={s.profit < 0 ? 'text-danger' : 'text-primary'}>{formatRupiah(s.profit)}</span>} />
              <Button variant="soft" size="sm" block className="mt-3" icon={<FileText size={16} />} onClick={() => navigate(`/laporan/${c.id}`)}>
                Lihat laporan siklus
              </Button>
            </Card>
          </Section>

          <Section title="Timeline siklus">
            <Card>
              <CycleTimeline data={data} />
            </Card>
          </Section>

          {sorted.stock.length > 0 && (
            <Section title="Perubahan populasi">
              <StockList records={sorted.stock} cycleId={c.id} />
            </Section>
          )}

          <Section title="Data benih">
            <Card>
              <KV k="Jumlah benih awal" v={formatEkor(c.seedCount)} />
              {c.seedSize && <KV k="Ukuran benih" v={c.seedSize} />}
              {c.seedWeightG && <KV k="Berat rata-rata benih" v={`${formatNumber(c.seedWeightG, 2)} g`} />}
              {c.seedPricePerFish !== undefined && <KV k="Harga per ekor" v={formatRupiah(c.seedPricePerFish)} />}
              {c.seedSource && <KV k="Sumber benih" v={c.seedSource} />}
              {c.targetWeightG && <KV k="Target berat panen" v={`${formatNumber(c.targetWeightG)} g/ekor`} />}
              {c.notes && <p className="small subtle mt-2" style={{ whiteSpace: 'pre-wrap' }}>{c.notes}</p>}
            </Card>
          </Section>
        </div>
      )}
      {tab === 'pakan' && <FeedingList records={sorted.feedings} showPond={false} />}
      {tab === 'air' && <WaterList records={water ?? []} showPond={false} />}
      {tab === 'sampling' && (
        <>
          <Banner tone="neutral">Sampling adalah estimasi berdasarkan sampel, tidak otomatis menggambarkan seluruh populasi secara sempurna.</Banner>
          <SamplingList records={sorted.samplings} showPond={false} />
        </>
      )}
      {tab === 'kematian' && <MortalityList records={sorted.mortality} showPond={false} />}
      {tab === 'panen' && <HarvestList records={sorted.harvests} showPond={false} />}

      <Sheet open={menu} onClose={() => setMenu(false)} title={c.name}>
        <List>
          <ListItem icon={<Pencil size={18} />} title="Edit siklus" onClick={() => (setMenu(false), setEdit(true))} />
          <ListItem icon={<Flag size={18} />} title="Ubah status" onClick={() => (setMenu(false), setStatus(true))} />
          <ListItem icon={<FileText size={18} />} tone="neutral" title="Laporan siklus" onClick={() => navigate(`/laporan/${c.id}`)} />
          <ListItem icon={<Trash2 size={18} />} tone="danger" title="Hapus siklus" onClick={() => (setMenu(false), setConfirm(true))} />
        </List>
      </Sheet>
      <ConfirmDialog
        open={confirm}
        title="Hapus siklus ini?"
        danger
        confirmLabel="Hapus permanen"
        busy={busy}
        message="Seluruh catatan pakan, sampling, kematian, perubahan populasi, dan panen siklus ini akan dihapus permanen. Catatan air dan transaksi lain tetap disimpan tanpa tautan siklus."
        onCancel={() => setConfirm(false)}
        onConfirm={async () => {
          setBusy(true);
          try {
            await deleteCycle(c.id, delFinance);
            toast('Siklus dihapus');
            navigate('/budidaya/siklus', { replace: true });
          } catch (e) {
            toastError(e, 'Gagal menghapus');
          } finally {
            setBusy(false);
          }
        }}
      >
        <CheckRow checked={delFinance} onChange={setDelFinance}>
          Hapus juga pengeluaran benih dan pemasukan panen yang dibuat otomatis
        </CheckRow>
      </ConfirmDialog>

      <CycleForm open={edit} onClose={() => setEdit(false)} cycle={c} />
      <StatusForm open={status} onClose={() => setStatus(false)} cycle={c} />
      <FeedingForm open={form === 'pakan'} onClose={() => setForm(null)} cycleId={c.id} />
      <WaterForm open={form === 'air'} onClose={() => setForm(null)} pondId={c.pondId} />
      <SamplingForm open={form === 'sampling'} onClose={() => setForm(null)} cycleId={c.id} />
      <MortalityForm open={form === 'kematian'} onClose={() => setForm(null)} cycleId={c.id} />
      <HarvestForm open={form === 'panen'} onClose={() => setForm(null)} cycleId={c.id} />
      <StockForm open={form === 'stok'} onClose={() => setForm(null)} cycleId={c.id} />
      <div className="tiny subtle" style={{ textAlign: 'center' }}>
        Dibuat {formatDate(c.startDate)} · status terakhir diubah {formatDate(c.statusHistory[c.statusHistory.length - 1]?.date ?? today())}
      </div>
    </div>
  );
}
