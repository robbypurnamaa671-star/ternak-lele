import { useEffect, useState } from 'react';
import { Sheet } from '../components/Sheet';
import { Banner, Button, KV } from '../components/ui';
import { DateField, NumberField, TextAreaField } from '../components/form';
import { CyclePicker } from './CyclePicker';
import type { GrowthSamplingRecord } from '../models/types';
import { saveSampling } from '../services/records';
import { useSubmit } from '../hooks/useSubmit';
import { today } from '../utils/dates';
import { formatKg, formatNumber, numToInput, parseNumber } from '../utils/format';
import { loadCycleData } from '../services/queries';
import { summarizeCycle } from '../services/analytics';

export function SamplingForm({ open, onClose, record, cycleId }: { open: boolean; onClose: () => void; record?: GrowthSamplingRecord; cycleId?: string }) {
  const [cycle, setCycle] = useState('');
  const [date, setDate] = useState(today());
  const [count, setCount] = useState('');
  const [weight, setWeight] = useState('');
  const [pop, setPop] = useState('');
  const [recorded, setRecorded] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const { busy, errors, run } = useSubmit();

  useEffect(() => {
    if (!open) return;
    setCycle(record?.cycleId ?? cycleId ?? '');
    setDate(record?.date ?? today());
    setCount(record ? String(record.sampleCount) : '');
    setWeight(numToInput(record?.sampleWeightG));
    setPop(record?.populationEst !== undefined ? String(record.populationEst) : '');
    setNotes(record?.notes ?? '');
  }, [open, record, cycleId]);

  useEffect(() => {
    if (!open || !cycle) return;
    loadCycleData(cycle).then((d) => {
      if (!d) return;
      const s = summarizeCycle(d);
      setRecorded(s.population);
      if (!record) setPop((v) => v || String(s.population));
    });
  }, [open, cycle, record]);

  const n = parseNumber(count);
  const w = parseNumber(weight);
  const avg = n && w ? w / n : undefined;
  const p = parseNumber(pop);
  const biomass = avg && p !== undefined ? (avg * p) / 1000 : undefined;

  const save = () =>
    run(async () => {
      await saveSampling({ cycleId: cycle, date, sampleCount: n as number, sampleWeightG: w as number, populationEst: p, notes }, record?.id);
      onClose();
    }, record ? 'Sampling diperbarui' : 'Sampling dicatat');

  return (
    <Sheet open={open} onClose={onClose} title={record ? 'Edit sampling' : 'Catat sampling pertumbuhan'} full footer={<Button block onClick={save} loading={busy}>Simpan</Button>}>
      <div className="stack">
        <CyclePicker value={cycle} onChange={setCycle} error={errors.cycleId} />
        <DateField label="Tanggal sampling" required value={date} onChange={setDate} error={errors.date} max={today()} />
        <div className="grid-2">
          <NumberField label="Jumlah sampel" required value={count} onChange={setCount} suffix="ekor" integer error={errors.sampleCount} placeholder="Contoh: 20" />
          <NumberField label="Total berat sampel" required value={weight} onChange={setWeight} suffix="gram" error={errors.sampleWeightG} placeholder="Contoh: 1000" />
        </div>
        <NumberField
          label="Perkiraan populasi di kolam"
          value={pop}
          onChange={setPop}
          suffix="ekor"
          integer
          error={errors.populationEst}
          hint={recorded !== null ? `Populasi menurut catatan: ${formatNumber(recorded, 0)} ekor. Ubah bila Anda punya perkiraan lain.` : undefined}
        />
        <div className="card flat">
          <div className="small bold mb-2">Hasil hitung otomatis</div>
          <KV k="Berat rata-rata per ekor" v={avg ? `${formatNumber(avg, 1)} g` : '—'} />
          <KV k="Ukuran (ekor per kg)" v={avg ? `${formatNumber(1000 / avg, 1)} ekor/kg` : '—'} />
          <KV k="Estimasi biomassa kolam" v={biomass !== undefined ? formatKg(biomass) : '—'} />
        </div>
        <Banner tone="neutral">
          Sampling adalah estimasi. Ambil ikan dari beberapa titik kolam secara acak (bukan hanya yang mudah ditangkap) agar hasilnya lebih mewakili. Hasil tidak otomatis menggambarkan seluruh populasi secara sempurna.
        </Banner>
        <TextAreaField label="Catatan kondisi ikan" value={notes} onChange={setNotes} rows={2} placeholder="Contoh: ukuran mulai tidak seragam, perlu sortir" />
      </div>
    </Sheet>
  );
}
