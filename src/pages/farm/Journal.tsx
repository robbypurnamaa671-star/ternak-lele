import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookOpen, Image as ImageIcon, Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Badge, Button, Card, Chips, EmptyState, KV, SearchBox } from '../../components/ui';
import { Sheet, ConfirmDialog } from '../../components/Sheet';
import { PhotoGrid } from '../../components/Photos';
import { JournalForm } from '../../forms/JournalForm';
import { db } from '../../db/db';
import { JOURNAL_CATEGORIES, labelOf } from '../../constants/options';
import type { JournalCategory, JournalEntry } from '../../models/types';
import { deleteJournal } from '../../services/journal';
import { useAutoOpen } from '../../hooks/useAutoOpen';
import { useNameMaps } from '../../hooks/data';
import { formatDate } from '../../utils/dates';
import { toast, toastError } from '../../utils/toast';

export default function Journal() {
  const entries = useLiveQuery(() => db.journal.orderBy('date').reverse().toArray(), []);
  const names = useNameMaps();
  const [open, setOpen] = useAutoOpen();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<JournalCategory | 'all'>('all');
  const [detail, setDetail] = useState<JournalEntry | null>(null);
  const [editing, setEditing] = useState<JournalEntry | undefined>();
  const [confirmDel, setConfirmDel] = useState(false);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (entries ?? []).filter((e) => {
      if (cat !== 'all' && e.category !== cat) return false;
      if (!needle) return true;
      return `${e.title} ${e.body}`.toLowerCase().includes(needle);
    });
  }, [entries, q, cat]);

  const remove = async () => {
    if (!detail) return;
    try {
      await deleteJournal(detail.id);
      toast('Catatan dihapus');
      setConfirmDel(false);
      setDetail(null);
    } catch (e) {
      toastError(e);
    }
  };

  return (
    <div className="stack">
      <PageHeader title="Jurnal budidaya" subtitle="Catatan harian dan foto kondisi kolam" back="/budidaya" />
      {(entries?.length ?? 0) > 0 && (
        <>
          <SearchBox value={q} onChange={setQ} placeholder="Cari catatan…" />
          <Chips options={[{ value: 'all' as const, label: 'Semua' }, ...JOURNAL_CATEGORIES]} value={cat} onChange={setCat} />
        </>
      )}

      {entries && entries.length === 0 && (
        <EmptyState
          icon={<BookOpen size={26} />}
          title="Jurnal masih kosong"
          message="Tulis pengamatan harian: kondisi air, nafsu makan, kendala, atau strategi pakan. Anda juga bisa menambahkan foto."
          action={
            <Button size="sm" icon={<Plus size={16} />} onClick={() => setOpen(true)}>
              Tulis catatan
            </Button>
          }
        />
      )}
      {entries && entries.length > 0 && filtered.length === 0 && <EmptyState icon={<BookOpen size={26} />} title="Tidak ada catatan yang cocok" message="Coba kata kunci atau kategori lain." />}

      {filtered.map((e) => (
        <Card key={e.id} onClick={() => setDetail(e)}>
          <div className="row-between">
            <span className="small subtle">{formatDate(e.date, { weekday: true })}</span>
            <Badge>{labelOf(JOURNAL_CATEGORIES, e.category)}</Badge>
          </div>
          <div className="title mt-1">{e.title}</div>
          {e.body && <div className="small subtle clamp-2 mt-1">{e.body}</div>}
          <div className="row small subtle mt-2 wrap" style={{ gap: 10 }}>
            {e.pondId && names?.pond.get(e.pondId) && <span>Kolam: {names.pond.get(e.pondId)?.name}</span>}
            {e.cycleId && names?.cycle.get(e.cycleId) && <span>Siklus: {names.cycle.get(e.cycleId)?.name}</span>}
            {e.photoIds.length > 0 && (
              <span className="row" style={{ gap: 4 }}>
                <ImageIcon size={14} /> {e.photoIds.length} foto
              </span>
            )}
          </div>
        </Card>
      ))}

      <button type="button" className="fab no-nav" onClick={() => setOpen(true)}>
        <Plus size={20} /> Tulis
      </button>

      <JournalForm
        open={open || !!editing}
        entry={editing}
        onClose={() => {
          setOpen(false);
          if (editing) setDetail(null);
          setEditing(undefined);
        }}
      />

      <Sheet
        open={!!detail && !editing}
        onClose={() => setDetail(null)}
        title={detail?.title ?? ''}
        footer={
          detail && (
            <div className="row">
              <Button variant="danger-soft" icon={<Trash2 size={16} />} onClick={() => setConfirmDel(true)}>
                Hapus
              </Button>
              <Button
                className="grow"
                icon={<Pencil size={16} />}
                onClick={() => {
                  setEditing(detail);
                }}
              >
                Ubah
              </Button>
            </div>
          )
        }
      >
        {detail && (
          <div className="stack">
            <div>
              <KV k="Tanggal" v={formatDate(detail.date, { weekday: true })} />
              <KV k="Kategori" v={labelOf(JOURNAL_CATEGORIES, detail.category)} />
              {detail.pondId && <KV k="Kolam" v={names?.pond.get(detail.pondId)?.name ?? '—'} />}
              {detail.cycleId && <KV k="Siklus" v={names?.cycle.get(detail.cycleId)?.name ?? '—'} />}
            </div>
            {detail.body && <p style={{ whiteSpace: 'pre-wrap', margin: 0, lineHeight: 1.6 }}>{detail.body}</p>}
            {detail.photoIds.length > 0 && <PhotoGrid ids={detail.photoIds} />}
          </div>
        )}
      </Sheet>
      <ConfirmDialog
        open={confirmDel}
        title="Hapus catatan ini?"
        message="Catatan beserta fotonya akan dihapus permanen dari perangkat."
        confirmLabel="Hapus"
        danger
        onConfirm={remove}
        onCancel={() => setConfirmDel(false)}
      />
    </div>
  );
}
