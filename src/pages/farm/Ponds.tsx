import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Archive, Layers, Plus } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Badge, Chips, EmptyState, List, ListItem, SearchBox } from '../../components/ui';
import { PondForm } from '../../forms/PondForm';
import { useAllCycleSummaries, usePonds } from '../../hooks/data';
import { useAutoOpen } from '../../hooks/useAutoOpen';
import { POND_TYPES, labelOf } from '../../constants/options';
import { formatEkor, formatVolume } from '../../utils/format';
import { useSettings } from '../../utils/settings';

export default function Ponds() {
  const settings = useSettings();
  const navigate = useNavigate();
  const ponds = usePonds(true);
  const summaries = useAllCycleSummaries();
  const [open, setOpen] = useAutoOpen();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'aktif' | 'arsip'>('aktif');

  const list = useMemo(
    () =>
      (ponds ?? [])
        .filter((p) => (filter === 'arsip' ? p.archived : !p.archived))
        .filter((p) => !q || `${p.name} ${p.location} ${labelOf(POND_TYPES, p.type)}`.toLowerCase().includes(q.toLowerCase())),
    [ponds, q, filter],
  );

  const activeCycle = (pondId: string) => summaries?.find((s) => s.data.cycle.pondId === pondId && s.summary.isActive);

  return (
    <div className="stack">
      <PageHeader title="Kolam" subtitle={ponds ? `${ponds.filter((p) => !p.archived).length} kolam aktif` : undefined} back="/budidaya" />
      <SearchBox value={q} onChange={setQ} placeholder="Cari kolam…" />
      <Chips options={[{ value: 'aktif', label: 'Aktif' }, { value: 'arsip', label: 'Diarsipkan' }]} value={filter} onChange={setFilter} />
      {ponds && !list.length ? (
        filter === 'arsip' ? (
          <EmptyState icon={<Archive size={26} />} title="Tidak ada kolam diarsipkan" message="Kolam yang tidak lagi dipakai dapat diarsipkan tanpa menghapus riwayatnya." />
        ) : q ? (
          <EmptyState icon={<Layers size={26} />} title="Tidak ditemukan" message={`Tidak ada kolam yang cocok dengan "${q}".`} />
        ) : (
          <EmptyState
            icon={<Layers size={26} />}
            title="Belum ada kolam"
            message="Tambahkan kolam pertama Anda: nama, jenis, dan ukurannya. Volume air dihitung otomatis."
            action={
              <button type="button" className="btn btn-primary sm" onClick={() => setOpen(true)}>
                <Plus size={18} /> Tambah kolam
              </button>
            }
          />
        )
      ) : (
        <List>
          {list.map((p) => {
            const ac = activeCycle(p.id);
            return (
              <ListItem
                key={p.id}
                icon={<Layers size={19} />}
                tone={p.archived ? 'neutral' : undefined}
                title={p.name}
                subtitle={[labelOf(POND_TYPES, p.type), p.volumeL ? formatVolume(p.volumeL, settings.volumeUnit) : null, ac ? `${ac.data.cycle.name}: ${formatEkor(ac.summary.population)}` : 'Tidak ada siklus aktif'].filter(Boolean).join(' · ')}
                right={ac ? <Badge tone="green">Aktif</Badge> : undefined}
                onClick={() => navigate(`/budidaya/kolam/${p.id}`)}
              />
            );
          })}
        </List>
      )}
      <button type="button" className="fab no-nav" onClick={() => setOpen(true)}>
        <Plus size={20} /> Kolam
      </button>
      <PondForm open={open} onClose={() => setOpen(false)} onSaved={(id) => navigate(`/budidaya/kolam/${id}`)} />
    </div>
  );
}
