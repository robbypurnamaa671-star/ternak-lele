import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartPulse, Plus, Skull } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Banner, Button, Card, EmptyState, Section, StatCard } from '../../components/ui';
import { SelectField } from '../../components/form';
import { Chart } from '../../components/Chart';
import { MortalityForm } from '../../forms/MortalityForm';
import { useAllCycleSummaries } from '../../hooks/data';
import { useAutoOpen } from '../../hooks/useAutoOpen';
import { addDays, formatDateShort, startOfWeek, today } from '../../utils/dates';
import { formatNumber, formatPercent } from '../../utils/format';
import { MortalityList } from './RecordLists';

export default function Mortality() {
  const navigate = useNavigate();
  const summaries = useAllCycleSummaries();
  const [open, setOpen] = useAutoOpen();
  const [cycleId, setCycleId] = useState('');

  const selected = summaries?.find((s) => s.data.cycle.id === cycleId);
  const records = useMemo(
    () =>
      (summaries ?? [])
        .filter((s) => !cycleId || s.data.cycle.id === cycleId)
        .flatMap((s) => s.data.mortality)
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt),
    [summaries, cycleId],
  );
  const total = records.reduce((s, m) => s + m.count, 0);
  const stocked = (summaries ?? []).filter((s) => !cycleId || s.data.cycle.id === cycleId).reduce((s, c) => s + c.summary.stocked + c.summary.added, 0);
  const last7 = records.filter((m) => m.date >= addDays(today(), -6)).reduce((s, m) => s + m.count, 0);

  const chart = useMemo(() => {
    const wk = startOfWeek(today());
    const labels: string[] = [];
    const data: number[] = [];
    for (let i = 11; i >= 0; i--) {
      const start = addDays(wk, -7 * i);
      const end = addDays(start, 6);
      labels.push(formatDateShort(start));
      data.push(records.filter((m) => m.date >= start && m.date <= end).reduce((s, m) => s + m.count, 0));
    }
    return { labels, series: [{ label: 'Ikan mati per minggu', data, color: '#D95C52' }] };
  }, [records]);

  return (
    <div className="stack">
      <PageHeader title="Kematian & kesehatan" back="/budidaya" />
      <SelectField label="Siklus" value={cycleId} onChange={setCycleId} options={(summaries ?? []).map((s) => ({ value: s.data.cycle.id, label: s.data.cycle.name }))} placeholder="Semua siklus" />

      <div className="grid-2">
        <StatCard icon={<Skull size={17} />} label="Total kematian" value={`${formatNumber(total, 0)} ekor`} tone="danger" />
        <StatCard
          icon={<Skull size={17} />}
          label="Terhadap jumlah tebar"
          value={stocked ? formatPercent((total / stocked) * 100) : '—'}
          sub={selected ? `dari ${formatNumber(stocked, 0)} ekor ditebar` : `${formatNumber(stocked, 0)} ekor ditebar (semua siklus)`}
          tone="danger"
        />
        <StatCard icon={<Skull size={17} />} label="7 hari terakhir" value={`${formatNumber(last7, 0)} ekor`} tone="warning" />
        <StatCard icon={<Skull size={17} />} label="Jumlah catatan" value={formatNumber(records.length, 0)} />
      </div>

      {records.length > 0 && (
        <Section title="Tren kematian (12 minggu)">
          <Card>
            <Chart type="bar" labels={chart.labels} series={chart.series} unit="ekor" />
          </Card>
        </Section>
      )}

      <Card className="card-water" onClick={() => navigate('/belajar/kesehatan')}>
        <div className="row">
          <HeartPulse size={22} className="text-water" />
          <div className="grow">
            <div className="title">Pusat informasi kesehatan ikan</div>
            <div className="small subtle">Kemungkinan penyebab, pemeriksaan awal, dan kapan menghubungi ahli</div>
          </div>
        </div>
      </Card>

      <Section title="Riwayat">
        <MortalityList
          records={records}
          empty={
            <EmptyState
              icon={<Skull size={26} />}
              title="Belum ada catatan kematian"
              message="Catat ikan mati beserta gejala dan kondisi air. Data ini membantu menemukan pola masalah lebih awal."
              action={
                <Button size="sm" icon={<Plus size={16} />} onClick={() => setOpen(true)}>
                  Catat kematian
                </Button>
              }
            />
          }
        />
      </Section>
      <Banner tone="neutral">Aplikasi tidak memberikan diagnosis penyakit. Bila kematian terus bertambah, hubungi penyuluh perikanan atau tenaga kesehatan ikan setempat.</Banner>

      <button type="button" className="fab no-nav" style={{ background: 'var(--danger)' }} onClick={() => setOpen(true)}>
        <Plus size={20} /> Catat
      </button>
      <MortalityForm open={open} onClose={() => setOpen(false)} cycleId={cycleId || undefined} />
    </div>
  );
}
