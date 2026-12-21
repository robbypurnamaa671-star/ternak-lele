import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, RefreshCcw } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Chips, EmptyState, SearchBox } from '../../components/ui';
import { CycleForm } from '../../forms/CycleForm';
import { useAllCycleSummaries, usePonds } from '../../hooks/data';
import { useAutoOpen } from '../../hooks/useAutoOpen';
import { CycleProgressCard } from '../home/CycleProgressCard';

type Filter = 'aktif' | 'selesai' | 'semua';

export default function Cycles() {
  const navigate = useNavigate();
  const summaries = useAllCycleSummaries();
  const ponds = usePonds(true);
  const [open, setOpen] = useAutoOpen();
  const [filter, setFilter] = useState<Filter>('aktif');
  const [q, setQ] = useState('');

  const list = useMemo(() => {
    const pondName = (id: string) => ponds?.find((p) => p.id === id)?.name ?? '';
    return (summaries ?? [])
      .filter((s) => (filter === 'aktif' ? s.summary.isActive : filter === 'selesai' ? !s.summary.isActive : true))
      .filter((s) => !q || `${s.data.cycle.name} ${pondName(s.data.cycle.pondId)}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => b.data.cycle.startDate.localeCompare(a.data.cycle.startDate));
  }, [summaries, ponds, filter, q]);

  return (
    <div className="stack">
      <PageHeader title="Siklus budidaya" subtitle="Dari persiapan kolam sampai panen" back="/budidaya" />
      <SearchBox value={q} onChange={setQ} placeholder="Cari siklus atau kolam…" />
      <Chips
        options={[
          { value: 'aktif', label: 'Aktif' },
          { value: 'selesai', label: 'Selesai / batal' },
          { value: 'semua', label: 'Semua' },
        ]}
        value={filter}
        onChange={setFilter}
      />
      {summaries && !list.length ? (
        <EmptyState
          icon={<RefreshCcw size={26} />}
          title={q ? 'Tidak ditemukan' : filter === 'aktif' ? 'Belum ada siklus aktif' : 'Belum ada siklus'}
          message={q ? undefined : 'Siklus mencatat satu periode budidaya di satu kolam: benih, pakan, pertumbuhan, sampai panen.'}
          action={
            !q && (
              <button type="button" className="btn btn-primary sm" onClick={() => setOpen(true)}>
                <Plus size={18} /> Buat siklus
              </button>
            )
          }
        />
      ) : (
        <div className="stack">
          {list.map((s) => (
            <CycleProgressCard key={s.data.cycle.id} data={s.data} summary={s.summary} pondName={ponds?.find((p) => p.id === s.data.cycle.pondId)?.name} />
          ))}
        </div>
      )}
      <button type="button" className="fab no-nav" onClick={() => setOpen(true)}>
        <Plus size={20} /> Siklus
      </button>
      <CycleForm open={open} onClose={() => setOpen(false)} onSaved={(id) => navigate(`/budidaya/siklus/${id}`)} />
    </div>
  );
}
