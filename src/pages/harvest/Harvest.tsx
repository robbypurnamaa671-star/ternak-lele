import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { CalendarClock, ChevronRight, FileText, Plus, Scale, Wallet, Waves } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Badge, Button, Card, EmptyState, ProgressBar, Section, StatCard } from '../../components/ui';
import { SelectField } from '../../components/form';
import { HarvestForm } from '../../forms/HarvestForm';
import { HarvestList } from '../farm/RecordLists';
import { db } from '../../db/db';
import { useAllCycleSummaries } from '../../hooks/data';
import { useAutoOpen } from '../../hooks/useAutoOpen';
import { harvestRevenue } from '../../services/finance';
import { formatDate } from '../../utils/dates';
import { formatEkor, formatKg, formatNumber, formatRupiah } from '../../utils/format';

export default function Harvest() {
  const navigate = useNavigate();
  const [open, setOpen] = useAutoOpen();
  const [cycleId, setCycleId] = useState('');
  const harvests = useLiveQuery(() => db.harvests.orderBy('date').reverse().toArray(), []);
  const summaries = useAllCycleSummaries();

  const filtered = useMemo(() => (harvests ?? []).filter((h) => !cycleId || h.cycleId === cycleId), [harvests, cycleId]);
  const totalKg = filtered.reduce((s, h) => s + h.totalWeightKg, 0);
  const totalRevenue = filtered.reduce((s, h) => s + harvestRevenue(h), 0);
  const counted = filtered.filter((h) => h.fishCount).reduce((s, h) => s + (h.fishCount ?? 0), 0);
  const active = (summaries ?? []).filter((s) => s.summary.isActive).sort((a, b) => (a.summary.daysToTarget ?? 9999) - (b.summary.daysToTarget ?? 9999));
  const cycleOptions = (summaries ?? []).filter((s) => s.data.harvests.length > 0).map((s) => ({ value: s.data.cycle.id, label: s.data.cycle.name }));

  return (
    <div className="stack">
      <PageHeader title="Panen" subtitle="Catat panen bertahap maupun panen total" back={false} />

      <div className="grid-2">
        <StatCard icon={<Scale size={17} />} label="Total panen" value={formatKg(totalKg, 1)} sub={counted ? formatEkor(counted) + ' tercatat' : undefined} />
        <StatCard icon={<Wallet size={17} />} label="Nilai penjualan" value={formatRupiah(totalRevenue)} sub={`${filtered.length} kali panen`} tone="water" />
      </div>

      {active.length > 0 && (
        <Section title="Siklus yang sedang berjalan">
          <div className="stack">
            {active.map(({ data, summary }) => (
              <Card key={data.cycle.id} onClick={() => navigate(`/budidaya/siklus/${data.cycle.id}`)}>
                <div className="row-between">
                  <span className="title truncate">{data.cycle.name}</span>
                  {summary.daysToTarget !== undefined && (
                    <Badge tone={summary.daysToTarget < 0 ? 'danger' : summary.daysToTarget <= 7 ? 'warning' : 'blue'}>
                      {summary.daysToTarget < 0 ? `lewat ${-summary.daysToTarget} hari` : summary.daysToTarget === 0 ? 'target hari ini' : `${summary.daysToTarget} hari lagi`}
                    </Badge>
                  )}
                </div>
                <div className="small subtle mt-1">
                  Hari ke-{summary.doc}
                  {data.cycle.targetHarvestDate ? ` · target ${formatDate(data.cycle.targetHarvestDate, { short: true })}` : ''}
                  {summary.latestAvgWeightG ? ` · rata-rata ${formatNumber(summary.latestAvgWeightG, 0)} g` : ''}
                </div>
                {summary.progressPct !== undefined && (
                  <div className="mt-2">
                    <ProgressBar value={summary.progressPct} />
                  </div>
                )}
                <div className="small mt-2">
                  {summary.estimatedHarvestKg ? (
                    <>
                      Estimasi panen: <b>{formatKg(summary.estimatedHarvestKg, 0)}</b> <span className="subtle">(perkiraan dari sampling)</span>
                    </>
                  ) : (
                    <span className="subtle">Lakukan sampling untuk melihat estimasi panen.</span>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </Section>
      )}

      <div className="grid-2">
        <Card tight onClick={() => navigate('/keuangan')}>
          <div className="row">
            <Wallet size={20} className="text-primary" />
            <div className="grow small bold">Keuangan</div>
            <ChevronRight size={16} className="subtle" />
          </div>
        </Card>
        <Card tight onClick={() => navigate('/budidaya/kalender')}>
          <div className="row">
            <CalendarClock size={20} className="text-water" />
            <div className="grow small bold">Jadwal panen</div>
            <ChevronRight size={16} className="subtle" />
          </div>
        </Card>
      </div>

      <Section title="Riwayat panen">
        {cycleOptions.length > 1 && <SelectField label="Siklus" value={cycleId} onChange={setCycleId} options={cycleOptions} placeholder="Semua siklus" />}
        <div className={cycleOptions.length > 1 ? 'mt-2' : undefined}>
          <HarvestList
            records={filtered}
            empty={
              <EmptyState
                icon={<Waves size={26} />}
                title="Belum ada catatan panen"
                message="Catat setiap panen, termasuk panen sebagian. Siklus tidak otomatis selesai; Anda yang menentukan statusnya."
                action={
                  <Button size="sm" icon={<Plus size={16} />} onClick={() => setOpen(true)}>
                    Catat panen
                  </Button>
                }
              />
            }
          />
        </div>
      </Section>

      {(summaries ?? []).some((s) => s.data.harvests.length > 0) && (
        <Section title="Laporan per siklus">
          <div className="stack">
            {(summaries ?? [])
              .filter((s) => s.data.harvests.length > 0 || !s.summary.isActive)
              .map((s) => (
                <Card key={s.data.cycle.id} tight onClick={() => navigate(`/laporan/${s.data.cycle.id}`)}>
                  <div className="row">
                    <FileText size={18} className="text-primary" />
                    <div className="grow">
                      <div className="bold small">{s.data.cycle.name}</div>
                      <div className="tiny subtle">
                        {formatKg(s.summary.harvestKg, 1)} · laba/rugi {formatRupiah(s.summary.profit)}
                      </div>
                    </div>
                    <ChevronRight size={16} className="subtle" />
                  </div>
                </Card>
              ))}
          </div>
        </Section>
      )}

      <button type="button" className="fab" onClick={() => setOpen(true)}>
        <Plus size={20} /> Catat panen
      </button>
      <HarvestForm open={open} onClose={() => setOpen(false)} cycleId={cycleId || active[0]?.data.cycle.id} />
    </div>
  );
}
