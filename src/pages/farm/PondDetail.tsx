import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Archive, ArchiveRestore, MoreVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import { db } from '../../db/db';
import { PageHeader } from '../../components/PageHeader';
import { Badge, Button, Card, EmptyState, IconButton, KV, List, ListItem, Loading, Section, Segmented, StatCard } from '../../components/ui';
import { ConfirmDialog, Sheet } from '../../components/Sheet';
import { PondForm } from '../../forms/PondForm';
import { CycleForm } from '../../forms/CycleForm';
import { useAllCycleSummaries, usePond } from '../../hooks/data';
import { deletePond, pondDependents, setPondArchived } from '../../services/ponds';
import { CYCLE_STATUSES, POND_TYPES, labelOf } from '../../constants/options';
import { formatDate, formatDateShort } from '../../utils/dates';
import { formatEkor, formatKg, formatNumber, formatRupiah, formatVolume } from '../../utils/format';
import { useSettings } from '../../utils/settings';
import { toast, toastError } from '../../utils/toast';
import { CycleProgressCard } from '../home/CycleProgressCard';
import { FeedingList, HarvestList, MortalityList, SamplingList, WaterList } from './RecordLists';
import { RefreshCcw, Layers, Fish, Wallet } from 'lucide-react';

type Tab = 'ringkasan' | 'pakan' | 'air' | 'sampling' | 'kematian' | 'panen';

export default function PondDetail() {
  const settings = useSettings();
  const { pondId } = useParams();
  const navigate = useNavigate();
  const pond = usePond(pondId);
  const summaries = useAllCycleSummaries();
  const [tab, setTab] = useState<Tab>('ringkasan');
  const [edit, setEdit] = useState(false);
  const [menu, setMenu] = useState(false);
  const [newCycle, setNewCycle] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ cycles: number; records: number } | null>(null);
  const [busy, setBusy] = useState(false);

  const records = useLiveQuery(async () => {
    if (!pondId) return null;
    const by = <T extends { date: string; createdAt: number }>(rows: T[]) => rows.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
    const [f, w, s, m, h, e, j] = await Promise.all([
      db.feedings.where('pondId').equals(pondId).toArray(),
      db.water.where('pondId').equals(pondId).toArray(),
      db.samplings.where('pondId').equals(pondId).toArray(),
      db.mortality.where('pondId').equals(pondId).toArray(),
      db.harvests.where('pondId').equals(pondId).toArray(),
      db.expenses.where('pondId').equals(pondId).toArray(),
      db.journal.where('pondId').equals(pondId).toArray(),
    ]);
    return { f: by(f), w: by(w), s: by(s), m: by(m), h: by(h), e, j: by(j) };
  }, [pondId]);

  if (pond === undefined || !summaries || !records) return <Loading />;
  if (!pond) {
    return (
      <div>
        <PageHeader title="Kolam" back="/budidaya/kolam" />
        <EmptyState icon={<Layers size={26} />} title="Kolam tidak ditemukan" message="Kolam ini mungkin sudah dihapus." />
      </div>
    );
  }

  const cycles = summaries.filter((s) => s.data.cycle.pondId === pond.id).sort((a, b) => b.data.cycle.startDate.localeCompare(a.data.cycle.startDate));
  const active = cycles.find((c) => c.summary.isActive);
  const totalExpense = records.e.reduce((s, x) => s + x.amount, 0);
  const size =
    pond.shape === 'bulat'
      ? pond.diameterM
        ? `Ø ${formatNumber(pond.diameterM)} m`
        : undefined
      : pond.lengthM && pond.widthM
        ? `${formatNumber(pond.lengthM)} × ${formatNumber(pond.widthM)} m`
        : undefined;

  const askDelete = async () => {
    setMenu(false);
    setConfirmDelete(await pondDependents(pond.id));
  };

  return (
    <div className="stack">
      <PageHeader
        title={pond.name}
        subtitle={`${labelOf(POND_TYPES, pond.type)}${pond.archived ? ' · Diarsipkan' : ''}`}
        back="/budidaya/kolam"
        actions={
          <IconButton label="Menu kolam" onClick={() => setMenu(true)}>
            <MoreVertical size={22} />
          </IconButton>
        }
      />

      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: 520 }}>
          <Segmented
            options={[
              { value: 'ringkasan', label: 'Ringkasan' },
              { value: 'pakan', label: 'Pakan' },
              { value: 'air', label: 'Air' },
              { value: 'sampling', label: 'Sampling' },
              { value: 'kematian', label: 'Mati' },
              { value: 'panen', label: 'Panen' },
            ]}
            value={tab}
            onChange={setTab}
          />
        </div>
      </div>

      {tab === 'ringkasan' && (
        <div className="stack-lg">
          <div className="grid-2">
            <StatCard icon={<RefreshCcw size={17} />} label="Siklus aktif" value={active ? active.data.cycle.name : '—'} sub={active ? labelOf(CYCLE_STATUSES, active.data.cycle.status) : 'Tidak ada'} />
            <StatCard icon={<Fish size={17} />} label="Populasi saat ini" value={active ? formatNumber(active.summary.population, 0) : '—'} sub={active ? `dari ${formatEkor(active.data.cycle.seedCount)} benih awal` : 'menurut catatan'} />
            <StatCard icon={<Layers size={17} />} label="Volume air" value={formatVolume(pond.volumeL, settings.volumeUnit)} sub={pond.volumeL ? formatVolume(pond.volumeL, settings.volumeUnit === 'm3' ? 'liter' : 'm3') : 'Isi ukuran kolam'} tone="water" />
            <StatCard icon={<Wallet size={17} />} label="Total pengeluaran" value={formatRupiah(totalExpense)} sub="terkait kolam ini" tone="warning" />
          </div>

          <Section title="Siklus aktif">
            {active ? (
              <CycleProgressCard data={active.data} summary={active.summary} pondName={pond.name} />
            ) : (
              <EmptyState
                icon={<RefreshCcw size={24} />}
                title="Tidak ada siklus aktif"
                message="Buat siklus untuk mulai mencatat benih, pakan, dan pertumbuhan di kolam ini."
                action={
                  !pond.archived && (
                    <Button size="sm" icon={<Plus size={16} />} onClick={() => setNewCycle(true)}>
                      Buat siklus
                    </Button>
                  )
                }
              />
            )}
          </Section>

          <Section title="Informasi kolam">
            <Card>
              <KV k="Jenis" v={labelOf(POND_TYPES, pond.type)} />
              <KV k="Bentuk" v={pond.shape === 'bulat' ? 'Bulat' : 'Persegi'} />
              {size && <KV k="Ukuran" v={size} />}
              {pond.depthM && <KV k="Kedalaman" v={`${formatNumber(pond.depthM)} m`} />}
              {pond.waterHeightM && <KV k="Tinggi air" v={`${formatNumber(pond.waterHeightM)} m`} />}
              <KV k="Volume air" v={pond.volumeL ? `${formatVolume(pond.volumeL, settings.volumeUnit)}${pond.volumeManual ? ' (manual)' : ''}` : '—'} />
              {pond.plannedCapacity && <KV k="Kapasitas rencana" v={formatEkor(pond.plannedCapacity)} />}
              {pond.plannedCapacity && pond.volumeL ? <KV k="Kepadatan rencana" v={`${formatNumber(pond.plannedCapacity / (pond.volumeL / 1000), 0)} ekor/m³`} /> : null}
              {pond.location && <KV k="Lokasi" v={pond.location} />}
              {pond.builtDate && <KV k="Dibuat" v={formatDate(pond.builtDate)} />}
              {pond.notes && <p className="small subtle mt-2" style={{ whiteSpace: 'pre-wrap' }}>{pond.notes}</p>}
            </Card>
          </Section>

          <Section title="Riwayat siklus" action={pond.archived ? undefined : 'Siklus baru'} onAction={() => setNewCycle(true)}>
            {cycles.length ? (
              <List>
                {cycles.map((c) => (
                  <ListItem
                    key={c.data.cycle.id}
                    icon={<RefreshCcw size={18} />}
                    tone={c.summary.isActive ? undefined : 'neutral'}
                    title={c.data.cycle.name}
                    subtitle={`${formatDateShort(c.data.cycle.startDate)} · ${formatEkor(c.data.cycle.seedCount)} benih · panen ${formatKg(c.summary.harvestKg)}`}
                    right={<Badge tone={c.summary.isActive ? 'green' : undefined}>{labelOf(CYCLE_STATUSES, c.data.cycle.status)}</Badge>}
                    onClick={() => navigate(`/budidaya/siklus/${c.data.cycle.id}`)}
                  />
                ))}
              </List>
            ) : (
              <div className="small subtle">Belum ada siklus di kolam ini.</div>
            )}
          </Section>

          {records.j.length > 0 && (
            <Section title="Catatan aktivitas (jurnal)" action="Jurnal" onAction={() => navigate('/budidaya/jurnal')}>
              <List>
                {records.j.slice(0, 5).map((j) => (
                  <ListItem key={j.id} title={j.title} subtitle={`${formatDateShort(j.date)} · ${j.body.slice(0, 60)}`} onClick={() => navigate('/budidaya/jurnal')} />
                ))}
              </List>
            </Section>
          )}
        </div>
      )}
      {tab === 'pakan' && <FeedingList records={records.f} showPond={false} />}
      {tab === 'air' && <WaterList records={records.w} showPond={false} />}
      {tab === 'sampling' && <SamplingList records={records.s} showPond={false} />}
      {tab === 'kematian' && <MortalityList records={records.m} showPond={false} />}
      {tab === 'panen' && <HarvestList records={records.h} showPond={false} />}

      <Sheet open={menu} onClose={() => setMenu(false)} title={pond.name}>
        <List>
          <ListItem icon={<Pencil size={18} />} title="Edit kolam" onClick={() => (setMenu(false), setEdit(true))} />
          <ListItem
            icon={pond.archived ? <ArchiveRestore size={18} /> : <Archive size={18} />}
            tone="neutral"
            title={pond.archived ? 'Aktifkan kembali' : 'Arsipkan kolam'}
            subtitle={pond.archived ? undefined : 'Disembunyikan dari daftar, riwayat tetap tersimpan'}
            onClick={async () => {
              setMenu(false);
              await setPondArchived(pond.id, !pond.archived);
              toast(pond.archived ? 'Kolam diaktifkan kembali' : 'Kolam diarsipkan');
            }}
          />
          <ListItem icon={<Trash2 size={18} />} tone="danger" title="Hapus kolam" subtitle="Menghapus kolam dan seluruh catatan teknisnya" onClick={askDelete} />
        </List>
      </Sheet>

      <ConfirmDialog
        open={!!confirmDelete}
        title={`Hapus "${pond.name}"?`}
        danger
        confirmLabel="Hapus permanen"
        busy={busy}
        message={
          <>
            Kolam ini beserta <b>{confirmDelete?.cycles ?? 0} siklus</b> dan <b>{confirmDelete?.records ?? 0} catatan</b> (pakan, air, sampling, kematian, panen) akan dihapus permanen. Transaksi keuangan tetap disimpan tanpa tautan kolam. Pertimbangkan
            untuk mengarsipkan saja.
          </>
        }
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          setBusy(true);
          try {
            await deletePond(pond.id);
            toast('Kolam dihapus');
            navigate('/budidaya/kolam', { replace: true });
          } catch (e) {
            toastError(e, 'Gagal menghapus kolam');
          } finally {
            setBusy(false);
          }
        }}
      />
      <PondForm open={edit} onClose={() => setEdit(false)} pond={pond} />
      <CycleForm open={newCycle} onClose={() => setNewCycle(false)} pondId={pond.id} onSaved={(id) => navigate(`/budidaya/siklus/${id}`)} />
    </div>
  );
}
