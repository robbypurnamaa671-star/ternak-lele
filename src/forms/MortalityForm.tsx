import { useEffect, useState } from 'react';
import { Sheet } from '../components/Sheet';
import { Banner, Button } from '../components/ui';
import { DateField, NumberField, TextAreaField, TextField } from '../components/form';
import { CyclePicker } from './CyclePicker';
import type { FishMortalityRecord } from '../models/types';
import { saveMortality } from '../services/records';
import { useSubmit } from '../hooks/useSubmit';
import { today } from '../utils/dates';

export function MortalityForm({ open, onClose, record, cycleId }: { open: boolean; onClose: () => void; record?: FishMortalityRecord; cycleId?: string }) {
  const [cycle, setCycle] = useState('');
  const [date, setDate] = useState(today());
  const [count, setCount] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [behavior, setBehavior] = useState('');
  const [water, setWater] = useState('');
  const [cause, setCause] = useState('');
  const [action, setAction] = useState('');
  const [notes, setNotes] = useState('');
  const { busy, errors, run } = useSubmit();

  useEffect(() => {
    if (!open) return;
    setCycle(record?.cycleId ?? cycleId ?? '');
    setDate(record?.date ?? today());
    setCount(record ? String(record.count) : '');
    setSymptoms(record?.symptoms ?? '');
    setBehavior(record?.behavior ?? '');
    setWater(record?.waterCondition ?? '');
    setCause(record?.suspectedCause ?? '');
    setAction(record?.action ?? '');
    setNotes(record?.notes ?? '');
  }, [open, record, cycleId]);

  const save = () =>
    run(async () => {
      await saveMortality(
        { cycleId: cycle, date, count: Number(count.replace(/\D/g, '')) || (undefined as unknown as number), symptoms, behavior, waterCondition: water, suspectedCause: cause, action, notes },
        record?.id,
      );
      onClose();
    }, record ? 'Catatan diperbarui' : 'Kematian ikan dicatat');

  return (
    <Sheet open={open} onClose={onClose} title={record ? 'Edit catatan kematian' : 'Catat kematian / kesehatan'} full footer={<Button block onClick={save} loading={busy}>Simpan</Button>}>
      <div className="stack">
        <CyclePicker value={cycle} onChange={setCycle} error={errors.cycleId} />
        <div className="grid-2">
          <DateField label="Tanggal" required value={date} onChange={setDate} error={errors.date} max={today()} />
          <NumberField label="Jumlah ikan mati" required value={count} onChange={setCount} suffix="ekor" integer error={errors.count} />
        </div>
        <TextField label="Gejala yang diamati" value={symptoms} onChange={setSymptoms} placeholder="Contoh: luka di kulit, perut kembung" maxLength={500} />
        <TextField label="Perubahan perilaku" value={behavior} onChange={setBehavior} placeholder="Contoh: berenang miring, menggantung di permukaan" maxLength={500} />
        <TextField label="Kondisi air saat ditemukan" value={water} onChange={setWater} placeholder="Contoh: bau busuk, hijau pekat" maxLength={500} />
        <TextField label="Dugaan penyebab" value={cause} onChange={setCause} placeholder="Tulis sebagai dugaan, bukan diagnosis" maxLength={500} />
        <TextField label="Tindakan yang dilakukan" value={action} onChange={setAction} placeholder="Contoh: ganti air 30%, kurangi pakan" maxLength={500} />
        <TextAreaField label="Catatan tambahan" value={notes} onChange={setNotes} rows={2} />
        <Banner tone="neutral">
          Gejala sederhana tidak cukup untuk memastikan penyakit. Bila kematian terus bertambah, hubungi penyuluh perikanan atau tenaga kesehatan ikan setempat. Jangan memberi antibiotik atau bahan kimia tanpa anjuran ahli.
        </Banner>
      </div>
    </Sheet>
  );
}
