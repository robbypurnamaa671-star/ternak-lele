import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, Scale } from 'lucide-react';
import { db } from '../../db/db';
import { PageHeader } from '../../components/PageHeader';
import { Banner, Button, Card, EmptyState, Section, StatCard } from '../../components/ui';
import { SelectField } from '../../components/form';
import { Chart, type Series } from '../../components/Chart';
import { SamplingForm } from '../../forms/SamplingForm';
import { useCycles } from '../../hooks/data';
import { useAutoOpen } from '../../hooks/useAutoOpen';
import { samplingStats } from '../../calculators/formulas';
import { daysBetween, formatDateShort } from '../../utils/dates';
import { formatKg, formatNumber, formatPercent } from '../../utils/format';
import { SamplingList } from './RecordLists';

const COLORS = ['#43A66B', '#3198B5', '#E9A23B', '#8A6BBE', '#D95C52', '#176B45'];

export default function Sampling() {
  const cycles = useCycles();
  const [open, setOpen] = useAutoOpen();
  const [cycleId, setCycleId] = useState('');
  const all = useLiveQuery(() => db.samplings.toArray(), []);

  // Default: siklus aktif terbaru yang punya sampling.
  const effective = cycleId || (cycles ?? []).find((c) => (all ?? []).some((s) => s.cycleId === c.id))?.id || '';
  const records = useMemo(() => (all ?? []).filter((s) => !effective || s.cycleId === effective).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt), [all, effective]);

  const latest = records[0];
  const prev = records[1];
  const st = latest ? samplingStats(latest, prev, daysBetween) : undefined;

  const chart = useMemo(() => {
    const pts = [...records].reverse();
    if (!pts.length) return null;
    const labels = pts.map((p) => formatDateShort(p.date));
    const cyc = cycles?.find((c) => c.id === effective);
    const series: Series[] = [{ label: 'Berat rata-rata (g)', data: pts.map((p) => Math.round((p.sampleWeightG / p.sampleCount) * 10) / 10), color: COLORS[0], fill: true }];
    if (cyc?.targetWeightG) series.push({ label: 'Target', data: pts.map(() => cyc.targetWeightG!), color: COLORS[2], dashed: true });
    return { labels, series };
  }, [records, cycles, effective]);

  return (
    <div className="stack">
      <PageHeader title="Sampling pertumbuhan" back="/budidaya" />
      <SelectField label="Siklus" value={effective} onChange={setCycleId} options={(cycles ?? []).map((c) => ({ value: c.id, label: c.name }))} placeholder="Semua siklus" />

      {latest && st && (
        <div className="grid-2">
          <StatCard icon={<Scale size={17} />} label="Berat rata-rata terakhir" value={`${formatNumber(st.avgWeightG, 1)} g`} sub={`${formatDateShort(latest.date)} · ${formatNumber(1000 / st.avgWeightG, 1)} ekor/kg`} />
          <StatCard
            icon={<Scale size={17} />}
            label="Pertumbuhan"
            value={st.gainG !== undefined ? `${st.gainG >= 0 ? '+' : ''}${formatNumber(st.gainG, 1)} g` : '—'}
            sub={st.gainPct !== undefined ? `${formatPercent(st.gainPct)}${st.dailyGainG !== undefined ? ` · ${formatNumber(st.dailyGainG, 2)} g/hari` : ''}` : 'Butuh 2 sampling'}
          />
          <StatCard icon={<Scale size={17} />} label="Estimasi biomassa" value={st.biomassKg !== undefined ? formatKg(st.biomassKg) : '—'} sub={latest.populationEst !== undefined ? `populasi ${formatNumber(latest.populationEst, 0)} ekor` : 'Isi perkiraan populasi'} tone="water" />
          <StatCard icon={<Scale size={17} />} label="Jumlah sampling" value={formatNumber(records.length, 0)} sub={effective ? 'di siklus ini' : 'semua siklus'} />
        </div>
      )}

      {chart && effective && (
        <Section title="Perkembangan berat ikan">
          <Card>
            <Chart type="line" labels={chart.labels} series={chart.series} unit="g" />
          </Card>
        </Section>
      )}

      <Banner tone="neutral">Sampling adalah estimasi berdasarkan sebagian ikan. Ambil sampel dari beberapa titik secara acak agar lebih mewakili. Hasil tidak otomatis menggambarkan seluruh populasi secara sempurna.</Banner>

      <Section title="Riwayat sampling">
        <SamplingList
          records={records}
          empty={
            <EmptyState
              icon={<Scale size={26} />}
              title="Belum ada sampling"
              message="Timbang beberapa ekor ikan secara berkala untuk mengetahui berat rata-rata, pertumbuhan, dan biomassa kolam."
              action={
                <Button size="sm" icon={<Plus size={16} />} onClick={() => setOpen(true)}>
                  Catat sampling
                </Button>
              }
            />
          }
        />
      </Section>

      <button type="button" className="fab no-nav" onClick={() => setOpen(true)}>
        <Plus size={20} /> Sampling
      </button>
      <SamplingForm open={open} onClose={() => setOpen(false)} cycleId={effective || undefined} />
    </div>
  );
}
