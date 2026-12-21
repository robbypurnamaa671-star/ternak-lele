import { useEffect, useState } from 'react';
import { Sheet } from '../components/Sheet';
import { Banner, Button, KV } from '../components/ui';
import { CheckRow, DateField, MoneyField, NumberField, TextAreaField, TextField } from '../components/form';
import { CyclePicker } from './CyclePicker';
import type { HarvestRecord } from '../models/types';
import { saveHarvest } from '../services/finance';
import { useSubmit } from '../hooks/useSubmit';
import { today } from '../utils/dates';
import { formatEkor, formatNumber, formatPercent, formatRupiah, moneyToInput, numToInput, parseNumber } from '../utils/format';
import { loadCycleData } from '../services/queries';
import { summarizeCycle } from '../services/analytics';

export function HarvestForm({ open, onClose, record, cycleId }: { open: boolean; onClose: () => void; record?: HarvestRecord; cycleId?: string }) {
  const [cycle, setCycle] = useState('');
  const [date, setDate] = useState(today());
  const [count, setCount] = useState('');
  const [weight, setWeight] = useState('');
  const [price, setPrice] = useState('');
  const [buyer, setBuyer] = useState('');
  const [isFinal, setIsFinal] = useState(false);
  const [recordIncome, setRecordIncome] = useState(true);
  const [notes, setNotes] = useState('');
  const [population, setPopulation] = useState<number | null>(null);
  const { busy, errors, run } = useSubmit();

  useEffect(() => {
    if (!open) return;
    setCycle(record?.cycleId ?? cycleId ?? '');
    setDate(record?.date ?? today());
    setCount(record?.fishCount !== undefined ? String(record.fishCount) : '');
    setWeight(numToInput(record?.totalWeightKg));
    setPrice(moneyToInput(record?.pricePerKg));
    setBuyer(record?.buyer ?? '');
    setIsFinal(record?.isFinal ?? false);
    setRecordIncome(record ? !!record.incomeId : true);
    setNotes(record?.notes ?? '');
  }, [open, record, cycleId]);

  useEffect(() => {
    if (!open || !cycle) return;
    loadCycleData(cycle).then((d) => {
      if (!d) return;
      // Populasi sebelum panen ini (bila mengedit, tambahkan kembali jumlah panen ini).
      const s = summarizeCycle({ ...d, harvests: d.harvests.filter((h) => h.id !== record?.id) });
      setPopulation(s.population);
    });
  }, [open, cycle, record]);

  const n = parseNumber(count);
  const w = parseNumber(weight);
  const p = parseNumber(price);
  const avg = n && w ? (w * 1000) / n : undefined;
  const revenue = w && p ? w * p : undefined;
  const pctOfPop = n && population ? (n / population) * 100 : undefined;

  const save = () =>
    run(async () => {
      await saveHarvest({ cycleId: cycle, date, fishCount: n, totalWeightKg: w as number, pricePerKg: p, buyer, isFinal, notes, recordIncome }, record?.id);
      onClose();
    }, record ? 'Panen diperbarui' : 'Panen dicatat');

  return (
    <Sheet open={open} onClose={onClose} title={record ? 'Edit catatan panen' : 'Catat panen'} full footer={<Button block onClick={save} loading={busy}>Simpan panen</Button>}>
      <div className="stack">
        <CyclePicker value={cycle} onChange={setCycle} error={errors.cycleId} includeAll={!!record} />
        <DateField label="Tanggal panen" required value={date} onChange={setDate} error={errors.date} max={today()} />
        <div className="grid-2">
          <NumberField label="Total berat panen" required value={weight} onChange={setWeight} suffix="kg" error={errors.totalWeightKg} placeholder="Contoh: 150" />
          <NumberField label="Jumlah ikan" value={count} onChange={setCount} suffix="ekor" integer error={errors.fishCount} hint="Opsional" />
        </div>
        <MoneyField label="Harga jual per kg" value={price} onChange={setPrice} error={errors.pricePerKg} />
        <TextField label="Nama pembeli" value={buyer} onChange={setBuyer} placeholder="Contoh: Pengepul Pak Darto" maxLength={80} />

        <div className="card flat">
          <div className="small bold mb-2">Hitungan otomatis</div>
          <KV k="Rata-rata berat per ekor" v={avg ? `${formatNumber(avg, 1)} g` : '—'} />
          <KV k="Ukuran (ekor per kg)" v={avg ? `${formatNumber(1000 / avg, 1)} ekor/kg` : '—'} />
          <KV k="Total pendapatan" v={revenue ? formatRupiah(revenue) : '—'} />
          <KV k="Populasi tercatat sebelum panen" v={population !== null ? formatEkor(population) : '—'} />
          <KV k="Dipanen terhadap populasi" v={pctOfPop !== undefined ? formatPercent(pctOfPop) : '—'} />
        </div>
        {!n && <div className="small subtle">Bila jumlah ekor tidak diisi, aplikasi memperkirakannya dari berat panen ÷ berat rata-rata sampling terakhir (ditandai sebagai estimasi).</div>}
        {pctOfPop !== undefined && pctOfPop > 100 && (
          <Banner tone="warning">Jumlah dipanen melebihi populasi tercatat. Periksa catatan kematian, tebar tambahan, atau koreksi populasi.</Banner>
        )}

        <CheckRow checked={recordIncome} onChange={setRecordIncome}>
          Catat hasil penjualan sebagai pemasukan di Keuangan
        </CheckRow>
        <CheckRow checked={isFinal} onChange={setIsFinal}>
          Ini panen terakhir (kolam sudah kosong). Status siklus tetap Anda ubah sendiri.
        </CheckRow>
        <TextAreaField label="Catatan" value={notes} onChange={setNotes} rows={2} placeholder="Contoh: panen bertahap ukuran 8–10 ekor/kg" />
      </div>
    </Sheet>
  );
}
