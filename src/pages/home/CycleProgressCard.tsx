import { useNavigate } from 'react-router-dom';
import { Card, Badge, ProgressBar } from '../../components/ui';
import type { CycleData, CycleSummary } from '../../services/analytics';
import { CYCLE_STATUSES, labelOf } from '../../constants/options';
import { formatEkor, formatNumber, formatPercent } from '../../utils/format';
import { formatDateShort } from '../../utils/dates';

/** Ringkasan progres satu siklus (dipakai di Beranda dan daftar siklus). */
export function CycleProgressCard({ data, summary, pondName }: { data: CycleData; summary: CycleSummary; pondName?: string }) {
  const navigate = useNavigate();
  const c = data.cycle;
  const steps = CYCLE_STATUSES.filter((s) => s.value !== 'dibatalkan');
  const idx = steps.findIndex((s) => s.value === c.status);
  return (
    <Card onClick={() => navigate(`/budidaya/siklus/${c.id}`)}>
      <div className="row-between">
        <div className="grow">
          <div className="title truncate">{c.name}</div>
          <div className="small subtle truncate">
            {pondName ?? 'Kolam'} · Hari ke-{summary.doc}
          </div>
        </div>
        <Badge tone={c.status === 'dibatalkan' ? 'danger' : c.status === 'selesai' ? undefined : 'green'}>{labelOf(CYCLE_STATUSES, c.status)}</Badge>
      </div>
      <div className="row mt-3" style={{ gap: 4 }} aria-label="Tahapan siklus">
        {steps.map((s, i) => (
          <div key={s.value} title={s.label} style={{ flex: 1, height: 6, borderRadius: 99, background: idx >= 0 && i <= idx ? 'var(--fresh)' : 'var(--surface-3)' }} />
        ))}
      </div>
      {summary.progressPct !== undefined && summary.isActive && (
        <div className="mt-3">
          <div className="row-between tiny subtle mb-2" style={{ marginBottom: 4 }}>
            <span>{c.targetHarvestDate ? `Menuju target ${formatDateShort(c.targetHarvestDate)}` : 'Menuju target berat'}</span>
            <span className="bold">{formatPercent(summary.progressPct, 0)}</span>
          </div>
          <ProgressBar value={summary.progressPct} />
        </div>
      )}
      <div className="grid-3 mt-3 small">
        <div>
          <div className="tiny subtle">Populasi</div>
          <div className="bold num">{formatEkor(summary.population)}</div>
        </div>
        <div>
          <div className="tiny subtle">Berat rata-rata</div>
          <div className="bold num">{summary.latestAvgWeightG ? `${formatNumber(summary.latestAvgWeightG, 1)} g` : '—'}</div>
        </div>
        <div>
          <div className="tiny subtle">Kematian</div>
          <div className="bold num">{summary.mortalityPct !== undefined ? formatPercent(summary.mortalityPct) : '—'}</div>
        </div>
      </div>
    </Card>
  );
}
