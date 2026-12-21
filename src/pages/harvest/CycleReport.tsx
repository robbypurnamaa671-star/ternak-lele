import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Download, FileText, Info } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Banner, Button, Card, EmptyState, IconButton, KV, Loading, Section } from '../../components/ui';
import { Chart } from '../../components/Chart';
import { useCycleData, usePond } from '../../hooks/data';
import { CYCLE_STATUSES, EXPENSE_CATEGORIES, INCOME_CATEGORIES, labelOf } from '../../constants/options';
import { speciesName } from '../../constants/species';
import { cyclesCsv, csvFileName } from '../../services/csv';
import { exportTextFile } from '../../services/files';
import { harvestRevenue } from '../../services/finance';
import { formatDate, formatDateShort } from '../../utils/dates';
import { formatEkor, formatKg, formatNumber, formatPercent, formatRupiah } from '../../utils/format';
import { toast, toastError } from '../../utils/toast';

export default function CycleReport() {
  const { cycleId } = useParams();
  const navigate = useNavigate();
  const res = useCycleData(cycleId);
  const pond = usePond(res?.data.cycle.pondId);

  const breakdown = useMemo(() => {
    if (!res) return { ex: [] as [string, number][], inc: [] as [string, number][] };
    const ex = new Map<string, number>();
    for (const e of res.data.expenses) ex.set(labelOf(EXPENSE_CATEGORIES, e.category), (ex.get(labelOf(EXPENSE_CATEGORIES, e.category)) ?? 0) + e.amount);
    const inc = new Map<string, number>();
    for (const i of res.data.incomes) inc.set(labelOf(INCOME_CATEGORIES, i.category), (inc.get(labelOf(INCOME_CATEGORIES, i.category)) ?? 0) + i.amount);
    return { ex: [...ex.entries()].sort((a, b) => b[1] - a[1]), inc: [...inc.entries()].sort((a, b) => b[1] - a[1]) };
  }, [res]);

  const growth = useMemo(() => {
    if (!res) return null;
    const s = [...res.data.samplings].sort((a, b) => a.date.localeCompare(b.date));
    if (s.length < 2) return null;
    return { labels: s.map((x) => formatDateShort(x.date)), series: [{ label: 'Berat rata-rata', data: s.map((x) => Math.round((x.sampleWeightG / x.sampleCount) * 10) / 10), color: '#176B45' }] };
  }, [res]);

  if (res === undefined) return <Loading />;
  if (res === null)
    return (
      <div className="stack">
        <PageHeader title="Laporan siklus" back="/panen" />
        <EmptyState icon={<FileText size={26} />} title="Siklus tidak ditemukan" />
      </div>
    );

  const { data, summary: s } = res;
  const c = data.cycle;
  const exportCsv = async () => {
    try {
      const r = await exportTextFile(csvFileName('laporan-siklus'), await cyclesCsv(), 'text/csv');
      if (r === 'downloaded') toast('File CSV diunduh');
    } catch (e) {
      toastError(e, 'Gagal mengekspor CSV');
    }
  };
  const lastHarvest = [...data.harvests].sort((a, b) => b.date.localeCompare(a.date))[0];

  return (
    <div className="stack">
      <PageHeader
        title="Laporan siklus"
        subtitle={c.name}
        back={`/budidaya/siklus/${c.id}`}
        actions={
          <IconButton label="Ekspor CSV semua siklus" onClick={exportCsv}>
            <Download size={20} />
          </IconButton>
        }
      />

      <Card className="card-hero">
        <div className="small" style={{ opacity: 0.85 }}>
          {s.profit >= 0 ? 'Laba tercatat' : 'Rugi tercatat'}
        </div>
        <div className="title-xl num">{formatRupiah(s.profit)}</div>
        <div className="small mt-1" style={{ opacity: 0.85 }}>
          Pemasukan {formatRupiah(s.incomeTotal)} − pengeluaran {formatRupiah(s.expenseTotal)}
        </div>
      </Card>

      <Section title="Informasi siklus">
        <Card>
          <KV k="Kolam" v={pond?.name ?? '—'} />
          <KV k="Jenis lele" v={speciesName(c.speciesId)} />
          <KV k="Status" v={labelOf(CYCLE_STATUSES, c.status)} />
          <KV k="Mulai" v={formatDate(c.startDate)} />
          <KV k="Panen terakhir" v={lastHarvest ? formatDate(lastHarvest.date) : '—'} />
          <KV k="Lama pemeliharaan" v={`${s.doc} hari`} />
          <KV k="Benih awal" v={formatEkor(c.seedCount)} />
          {(s.added > 0 || s.removed > 0) && <KV k="Tambahan / dipindah" v={`+${formatNumber(s.added, 0)} / −${formatNumber(s.removed, 0)} ekor`} />}
        </Card>
      </Section>

      <Section title="Produksi">
        <Card>
          <KV k="Total panen" v={formatKg(s.harvestKg, 1)} />
          <KV k="Jumlah dipanen" v={s.harvestedCount ? `${formatEkor(s.harvestedCount)}${s.harvestedCountEstimated ? ' (sebagian estimasi)' : ''}` : '—'} />
          <KV k="Nilai panen" v={formatRupiah(data.harvests.reduce((x, h) => x + harvestRevenue(h), 0))} />
          <KV k="Total kematian" v={`${formatEkor(s.dead)}${s.mortalityPct !== undefined ? ` (${formatPercent(s.mortalityPct)})` : ''}`} />
          <KV k="SR" v={s.survivalPct !== undefined ? formatPercent(s.survivalPct) : '—'} />
          <KV k="Total pakan" v={formatKg(s.totalFeedKg, 1)} />
          <KV k="FCR" v={s.fcr !== undefined ? formatNumber(s.fcr, 2) : '—'} />
          <KV k="Perkiraan biaya pakan terpakai" v={s.feedCostKnown ? formatRupiah(s.feedCostEstimate) : '—'} />
          {s.isActive && <KV k="Ikan masih di kolam" v={`${formatEkor(s.population)}${s.biomassKg ? ` · ±${formatKg(s.biomassKg, 0)}` : ''}`} />}
        </Card>
        {s.fcrNote && <p className="tiny subtle mt-2">{s.fcrNote}</p>}
      </Section>

      {growth && (
        <Section title="Pertumbuhan (berat rata-rata)">
          <Card>
            <Chart type="line" labels={growth.labels} series={growth.series} unit="g" />
          </Card>
        </Section>
      )}

      <Section title="Rincian keuangan">
        <Card>
          <div className="small bold">Pengeluaran</div>
          {breakdown.ex.length === 0 ? <div className="small subtle">Belum ada pengeluaran terkait siklus ini.</div> : breakdown.ex.map(([k, v]) => <KV key={k} k={k} v={formatRupiah(v)} />)}
          <KV k={<b>Operasional</b>} v={formatRupiah(s.expenseOperational)} />
          <KV k={<b>Investasi</b>} v={formatRupiah(s.expenseInvestment)} />
          <div className="small bold mt-3">Pemasukan</div>
          {breakdown.inc.length === 0 ? <div className="small subtle">Belum ada pemasukan terkait siklus ini.</div> : breakdown.inc.map(([k, v]) => <KV key={k} k={k} v={formatRupiah(v)} />)}
          {s.harvestKg > 0 && <KV k="Biaya per kg panen" v={`${formatRupiah(s.expenseTotal / s.harvestKg)}/kg`} />}
          {s.harvestKg > 0 && <KV k="Biaya operasional per kg" v={`${formatRupiah(s.expenseOperational / s.harvestKg)}/kg`} />}
        </Card>
      </Section>

      <Banner tone="neutral" icon={<Info size={18} />}>
        Laporan disusun dari catatan Anda. Angka yang ditandai perkiraan (FCR, SR, biomassa) bergantung pada kelengkapan data sampling, kematian, dan panen. Biaya investasi dihitung penuh pada siklus ini bila dikaitkan dengan siklus.
      </Banner>
      <Button variant="secondary" icon={<Download size={18} />} onClick={exportCsv}>
        Ekspor CSV laporan semua siklus
      </Button>
      <Button variant="ghost" onClick={() => navigate('/keuangan')}>
        Buka Keuangan
      </Button>
    </div>
  );
}
