import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Calculator, CalendarDays, Droplets, Layers, Notebook, RefreshCcw, Scale, Skull, Wheat } from 'lucide-react';
import { db } from '../../db/db';
import { List, ListItem, Section } from '../../components/ui';
import { useActiveCycles, usePonds } from '../../hooks/data';
import { CycleProgressCard } from '../home/CycleProgressCard';
import { useAllCycleSummaries } from '../../hooks/data';

/** Tab Budidaya: pusat fitur manajemen kolam, siklus, catatan harian, dan alat. */
export default function Farm() {
  const navigate = useNavigate();
  const ponds = usePonds();
  const cycles = useActiveCycles();
  const summaries = useAllCycleSummaries();
  const counts = useLiveQuery(async () => ({
    feed: await db.feedings.count(),
    water: await db.water.count(),
    samp: await db.samplings.count(),
    dead: await db.mortality.count(),
    journal: await db.journal.count(),
    act: await db.activities.count(),
    calc: await db.calcHistory.count(),
  }), []);
  const active = (summaries ?? []).filter((s) => s.summary.isActive);
  const pondName = (id: string) => ponds?.find((p) => p.id === id)?.name;

  return (
    <div className="stack-lg">
      <header className="page-header">
        <div className="titles">
          <h1>Budidaya</h1>
          <p>Kelola kolam, siklus, dan catatan harian</p>
        </div>
      </header>

      <div className="grid-2">
        <button type="button" className="card clickable" style={{ border: 0, textAlign: 'left' }} onClick={() => navigate('/budidaya/kolam')}>
          <span className="stat-icon" style={{ width: 36, height: 36, borderRadius: 11, display: 'grid', placeItems: 'center', background: 'var(--primary-soft)', color: 'var(--primary)' }}>
            <Layers size={19} />
          </span>
          <div className="title mt-2">Kolam</div>
          <div className="small subtle">{ponds ? `${ponds.length} kolam aktif` : '…'}</div>
        </button>
        <button type="button" className="card clickable" style={{ border: 0, textAlign: 'left' }} onClick={() => navigate('/budidaya/siklus')}>
          <span className="stat-icon" style={{ width: 36, height: 36, borderRadius: 11, display: 'grid', placeItems: 'center', background: 'var(--primary-soft)', color: 'var(--primary)' }}>
            <RefreshCcw size={19} />
          </span>
          <div className="title mt-2">Siklus</div>
          <div className="small subtle">{cycles ? `${cycles.length} siklus aktif` : '…'}</div>
        </button>
      </div>

      {active.length > 0 && (
        <Section title="Siklus berjalan">
          <div className="stack">
            {active.map((c) => (
              <CycleProgressCard key={c.data.cycle.id} data={c.data} summary={c.summary} pondName={pondName(c.data.cycle.pondId)} />
            ))}
          </div>
        </Section>
      )}

      <Section title="Catatan harian">
        <List>
          <ListItem icon={<Wheat size={19} />} title="Pemberian pakan" subtitle={`Riwayat, total harian/mingguan, grafik · ${counts?.feed ?? 0} catatan`} onClick={() => navigate('/budidaya/pakan')} />
          <ListItem icon={<Droplets size={19} />} tone="water" title="Kualitas air" subtitle={`Suhu, pH, DO, amonia, nitrit, warna & bau · ${counts?.water ?? 0} catatan`} onClick={() => navigate('/budidaya/air')} />
          <ListItem icon={<Scale size={19} />} title="Sampling pertumbuhan" subtitle={`Berat rata-rata, biomassa, grafik · ${counts?.samp ?? 0} catatan`} onClick={() => navigate('/budidaya/sampling')} />
          <ListItem icon={<Skull size={19} />} tone="danger" title="Kematian & kesehatan" subtitle={`Riwayat, persentase, tren · ${counts?.dead ?? 0} catatan`} onClick={() => navigate('/budidaya/kematian')} />
        </List>
      </Section>

      <Section title="Produktivitas">
        <List>
          <ListItem icon={<CalendarDays size={19} />} title="Kalender & pengingat" subtitle={`Jadwal aktivitas, pengingat lokal · ${counts?.act ?? 0} aktivitas`} onClick={() => navigate('/budidaya/kalender')} />
          <ListItem icon={<Notebook size={19} />} tone="warning" title="Jurnal budidaya" subtitle={`Catatan pengalaman dengan foto · ${counts?.journal ?? 0} catatan`} onClick={() => navigate('/budidaya/jurnal')} />
          <ListItem icon={<Calculator size={19} />} tone="neutral" title="Kalkulator budidaya" subtitle="8 kalkulator offline dengan rumus dan asumsi" onClick={() => navigate('/kalkulator')} />
        </List>
      </Section>
    </div>
  );
}
