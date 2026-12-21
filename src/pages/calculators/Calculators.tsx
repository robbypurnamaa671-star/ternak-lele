import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Box, Calculator, Coins, Fish, Percent, Scale, Sprout, TrendingUp, Wheat, type LucideIcon } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { List, ListItem, Section } from '../../components/ui';
import { CALCULATORS, calculatorById, type CalcId } from '../../calculators/definitions';
import { db } from '../../db/db';
import { formatTimestamp } from '../../utils/dates';

export const CALC_ICONS: Record<CalcId, LucideIcon> = {
  volume: Box,
  benih: Sprout,
  pakan: Wheat,
  panen: Fish,
  modal: Coins,
  keuntungan: TrendingUp,
  fcr: Scale,
  sr: Percent,
};

export default function Calculators() {
  const navigate = useNavigate();
  const recent = useLiveQuery(() => db.calcHistory.orderBy('createdAt').reverse().limit(8).toArray(), []);
  return (
    <div className="stack">
      <PageHeader title="Kalkulator budidaya" subtitle="Semua dihitung di perangkat, tanpa internet" back="/budidaya" />
      <List>
        {CALCULATORS.map((c) => {
          const Icon = CALC_ICONS[c.id];
          return <ListItem key={c.id} icon={<Icon size={19} />} tone={c.id === 'volume' ? 'water' : undefined} title={c.title} subtitle={c.short} onClick={() => navigate(`/kalkulator/${c.id}`)} />;
        })}
      </List>
      {recent && recent.length > 0 && (
        <Section title="Perhitungan tersimpan terakhir">
          <List>
            {recent.map((h) => {
              const def = calculatorById(h.calcId);
              const main = h.summary[0];
              return (
                <ListItem
                  key={h.id}
                  icon={<Calculator size={18} />}
                  tone="neutral"
                  title={h.title || def?.title || 'Perhitungan'}
                  subtitle={`${def?.title ?? ''} · ${formatTimestamp(h.createdAt)}`}
                  right={main ? <span className="small bold">{main.value}</span> : undefined}
                  onClick={() => navigate(`/kalkulator/${h.calcId}?riwayat=${h.id}`)}
                />
              );
            })}
          </List>
        </Section>
      )}
      <p className="tiny subtle" style={{ margin: 0 }}>
        Hasil kalkulator adalah estimasi berdasarkan angka yang Anda masukkan. Setiap kalkulator menampilkan rumus, satuan, dan asumsi yang dipakai.
      </p>
    </div>
  );
}
