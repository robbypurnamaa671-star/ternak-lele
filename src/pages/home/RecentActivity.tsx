import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Droplets, Notebook, Scale, Skull, Wallet, Waves, Wheat } from 'lucide-react';
import { db } from '../../db/db';
import { List, ListItem, EmptyState } from '../../components/ui';
import { formatTimestamp } from '../../utils/dates';
import { formatKg, formatRupiah } from '../../utils/format';
import { useNameMaps } from '../../hooks/data';

interface Item {
  key: string;
  at: number;
  icon: ReactNode;
  tone?: 'water' | 'warning' | 'danger';
  title: string;
  sub: string;
  to: string;
}

/** Ringkasan catatan terbaru dari semua jenis catatan (berdasarkan waktu dibuat). */
export function RecentActivity() {
  const navigate = useNavigate();
  const names = useNameMaps();
  const items = useLiveQuery(async () => {
    const take = 6;
    const [f, w, s, m, h, j, e, i] = await Promise.all([
      db.feedings.orderBy('date').reverse().limit(take).toArray(),
      db.water.orderBy('date').reverse().limit(take).toArray(),
      db.samplings.orderBy('date').reverse().limit(take).toArray(),
      db.mortality.orderBy('date').reverse().limit(take).toArray(),
      db.harvests.orderBy('date').reverse().limit(take).toArray(),
      db.journal.orderBy('date').reverse().limit(take).toArray(),
      db.expenses.orderBy('date').reverse().limit(take).toArray(),
      db.incomes.orderBy('date').reverse().limit(take).toArray(),
    ]);
    return { f, w, s, m, h, j, e, i };
  }, []);
  if (!items || !names) return null;
  const pond = (id?: string) => (id ? names.pond.get(id)?.name ?? '' : '');
  const all: Item[] = [
    ...items.f.map((x) => ({ key: x.id, at: x.updatedAt, icon: <Wheat size={18} />, title: `Pakan ${formatKg(x.amountKg)}`, sub: pond(x.pondId), to: '/budidaya/pakan' })),
    ...items.w.map((x) => ({ key: x.id, at: x.updatedAt, icon: <Droplets size={18} />, tone: 'water' as const, title: 'Catatan kualitas air', sub: pond(x.pondId), to: '/budidaya/air' })),
    ...items.s.map((x) => ({ key: x.id, at: x.updatedAt, icon: <Scale size={18} />, title: `Sampling ${x.sampleCount} ekor`, sub: pond(x.pondId), to: '/budidaya/sampling' })),
    ...items.m.map((x) => ({ key: x.id, at: x.updatedAt, icon: <Skull size={18} />, tone: 'danger' as const, title: `${x.count} ikan mati`, sub: pond(x.pondId), to: '/budidaya/kematian' })),
    ...items.h.map((x) => ({ key: x.id, at: x.updatedAt, icon: <Waves size={18} />, title: `Panen ${formatKg(x.totalWeightKg)}`, sub: pond(x.pondId), to: '/panen' })),
    ...items.j.map((x) => ({ key: x.id, at: x.updatedAt, icon: <Notebook size={18} />, tone: 'warning' as const, title: x.title, sub: 'Jurnal', to: '/budidaya/jurnal' })),
    ...items.e.map((x) => ({ key: x.id, at: x.updatedAt, icon: <Wallet size={18} />, tone: 'warning' as const, title: `Pengeluaran ${formatRupiah(x.amount)}`, sub: x.description || 'Keuangan', to: '/keuangan' })),
    ...items.i.map((x) => ({ key: x.id, at: x.updatedAt, icon: <Wallet size={18} />, title: `Pemasukan ${formatRupiah(x.amount)}`, sub: x.description || 'Keuangan', to: '/keuangan' })),
  ]
    .sort((a, b) => b.at - a.at)
    .slice(0, 5);
  if (!all.length) return <EmptyState icon={<Notebook size={24} />} title="Belum ada catatan" message="Catatan pakan, air, sampling, panen, dan keuangan terbaru akan muncul di sini." />;
  return (
    <List>
      {all.map((x) => (
        <ListItem key={x.key} icon={x.icon} tone={x.tone} title={x.title} subtitle={[x.sub, formatTimestamp(x.at)].filter(Boolean).join(' · ')} onClick={() => navigate(x.to)} />
      ))}
    </List>
  );
}
