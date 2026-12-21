import { useEffect, useState } from 'react';
import { Sheet } from '../components/Sheet';
import { Button } from '../components/ui';
import { DateField, SelectField, TextAreaField, TextField } from '../components/form';
import { PhotoPicker } from '../components/Photos';
import { CyclePicker, PondPicker } from './CyclePicker';
import { JOURNAL_CATEGORIES } from '../constants/options';
import type { JournalCategory, JournalEntry } from '../models/types';
import { saveJournal } from '../services/journal';
import { deletePhotos } from '../services/photos';
import { useSubmit } from '../hooks/useSubmit';
import { today } from '../utils/dates';

export function JournalForm({ open, onClose, entry }: { open: boolean; onClose: () => void; entry?: JournalEntry }) {
  const [date, setDate] = useState(today());
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<JournalCategory>('umum');
  const [pond, setPond] = useState('');
  const [cycle, setCycle] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const { busy, errors, run } = useSubmit();

  useEffect(() => {
    if (!open) return;
    setDate(entry?.date ?? today());
    setTitle(entry?.title ?? '');
    setBody(entry?.body ?? '');
    setCategory(entry?.category ?? 'umum');
    setPond(entry?.pondId ?? '');
    setCycle(entry?.cycleId ?? '');
    setPhotos(entry?.photoIds ?? []);
  }, [open, entry]);

  // Foto baru yang batal disimpan langsung dihapus agar tidak memenuhi penyimpanan.
  const cancel = () => {
    const added = photos.filter((p) => !(entry?.photoIds ?? []).includes(p));
    deletePhotos(added).catch(() => undefined);
    onClose();
  };

  const save = () =>
    run(async () => {
      await saveJournal({ date, title, body, category, pondId: pond || undefined, cycleId: cycle || undefined, photoIds: photos }, entry?.id);
      onClose();
    }, entry ? 'Catatan diperbarui' : 'Catatan disimpan');

  return (
    <Sheet open={open} onClose={cancel} title={entry ? 'Edit catatan jurnal' : 'Catatan jurnal baru'} full footer={<Button block onClick={save} loading={busy}>Simpan catatan</Button>}>
      <div className="stack">
        <TextField label="Judul catatan" required value={title} onChange={setTitle} error={errors.title} maxLength={100} placeholder="Contoh: Nafsu makan turun setelah hujan" />
        <div className="grid-2">
          <DateField label="Tanggal" value={date} onChange={setDate} error={errors.date} />
          <SelectField label="Kategori" value={category} onChange={setCategory} options={JOURNAL_CATEGORIES} />
        </div>
        <TextAreaField label="Isi catatan" value={body} onChange={setBody} rows={6} maxLength={10000} placeholder="Tuliskan pengamatan, kendala, atau strategi yang Anda coba…" />
        <CyclePicker value={cycle} onChange={setCycle} optional includeAll label="Siklus (opsional)" />
        {!cycle && <PondPicker value={pond} onChange={setPond} optional label="Kolam (opsional)" />}
        <PhotoPicker value={photos} onChange={setPhotos} />
      </div>
    </Sheet>
  );
}
