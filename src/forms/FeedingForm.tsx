import { useEffect, useState } from 'react';
import { Sheet } from '../components/Sheet';
import { Button, Segmented } from '../components/ui';
import { DateField, MoneyField, NumberField, SelectField, TextAreaField, TextField, TimeField } from '../components/form';
import { CyclePicker } from './CyclePicker';
import type { FeedingRecord } from '../models/types';
import { saveFeeding } from '../services/records';
import { useFeedTypes } from '../hooks/data';
import { useSubmit } from '../hooks/useSubmit';
import { nowTime, today } from '../utils/dates';
import { moneyToInput, numToInput, parseNumber } from '../utils/format';
import { getSettings } from '../utils/settings';
import { db } from '../db/db';
import { summarizeCycle } from '../services/analytics';
import { loadCycleData } from '../services/queries';

export function FeedingForm({ open, onClose, record, cycleId }: { open: boolean; onClose: () => void; record?: FeedingRecord; cycleId?: string }) {
  const feedTypes = useFeedTypes(true);
  const [cycle, setCycle] = useState('');
  const [date, setDate] = useState(today());
  const [time, setTime] = useState(nowTime());
  const [feedTypeId, setFeedTypeId] = useState('');
  const [feedName, setFeedName] = useState('');
  const [brand, setBrand] = useState('');
  const [pellet, setPellet] = useState('');
  const [unit, setUnit] = useState<'kg' | 'g'>(getSettings().feedUnit);
  const [amount, setAmount] = useState('');
  const [fish, setFish] = useState('');
  const [price, setPrice] = useState('');
  const [notes, setNotes] = useState('');
  const { busy, errors, run } = useSubmit();

  useEffect(() => {
    if (!open) return;
    setCycle(record?.cycleId ?? cycleId ?? '');
    setDate(record?.date ?? today());
    setTime(record?.time ?? nowTime());
    setFeedTypeId(record?.feedTypeId ?? '');
    setFeedName(record?.feedName ?? '');
    setBrand(record?.brand ?? '');
    setPellet(record?.pelletSize ?? '');
    const u = record ? 'kg' : getSettings().feedUnit;
    setUnit(u);
    setAmount(record ? numToInput(record.amountKg) : '');
    setFish(record?.fishCountEst ? String(record.fishCountEst) : '');
    setPrice(moneyToInput(record?.pricePerKg));
    setNotes(record?.notes ?? '');
  }, [open, record, cycleId]);

  // Prefill dari catatan pakan terakhir dan populasi tercatat untuk mempercepat input harian.
  useEffect(() => {
    if (!open || record || !cycle) return;
    let alive = true;
    (async () => {
      const last = (await db.feedings.where('cycleId').equals(cycle).sortBy('date')).pop();
      const data = await loadCycleData(cycle);
      if (!alive) return;
      if (last) {
        setFeedTypeId((v) => v || last.feedTypeId || '');
        setFeedName((v) => v || last.feedName);
        setBrand((v) => v || last.brand);
        setPellet((v) => v || last.pelletSize);
        setPrice((v) => v || moneyToInput(last.pricePerKg));
      }
      if (data) {
        const s = summarizeCycle(data);
        if (s.population > 0) setFish((v) => v || String(s.population));
      }
    })();
    return () => {
      alive = false;
    };
  }, [open, record, cycle]);

  const pickFeedType = (id: string) => {
    setFeedTypeId(id);
    const ft = feedTypes?.find((f) => f.id === id);
    if (ft) {
      setFeedName(ft.name);
      setBrand(ft.brand);
      setPellet(ft.pelletSize);
      setPrice(moneyToInput(ft.pricePerKg));
    }
  };

  const changeUnit = (u: 'kg' | 'g') => {
    const n = parseNumber(amount);
    if (n !== undefined) setAmount(numToInput(u === 'g' ? Math.round(n * 1000 * 100) / 100 : n / 1000));
    setUnit(u);
  };

  const save = () =>
    run(async () => {
      const n = parseNumber(amount);
      await saveFeeding(
        {
          cycleId: cycle,
          date,
          time,
          feedTypeId: feedTypeId || undefined,
          feedName,
          brand,
          pelletSize: pellet,
          amountKg: n === undefined ? (undefined as unknown as number) : unit === 'g' ? n / 1000 : n,
          fishCountEst: parseNumber(fish),
          pricePerKg: parseNumber(price),
          notes,
        },
        record?.id,
      );
      onClose();
    }, record ? 'Catatan pakan diperbarui' : 'Pemberian pakan dicatat');

  const ftOptions = (feedTypes ?? []).filter((f) => !f.archived || f.id === feedTypeId).map((f) => ({ value: f.id, label: f.brand ? `${f.name} (${f.brand})` : f.name }));

  return (
    <Sheet open={open} onClose={onClose} title={record ? 'Edit pemberian pakan' : 'Catat pemberian pakan'} full footer={<Button block onClick={save} loading={busy}>Simpan</Button>}>
      <div className="stack">
        <CyclePicker value={cycle} onChange={setCycle} error={errors.cycleId} />
        <div className="grid-2">
          <DateField label="Tanggal" required value={date} onChange={setDate} error={errors.date} max={today()} />
          <TimeField label="Waktu" value={time} onChange={setTime} error={errors.time} />
        </div>
        {ftOptions.length > 0 && <SelectField label="Pilih dari daftar pakan" value={feedTypeId} onChange={pickFeedType} options={ftOptions} placeholder="— Isi manual —" />}
        <TextField label="Jenis / nama pakan" required value={feedName} onChange={setFeedName} placeholder="Contoh: Pelet apung" error={errors.feedName} maxLength={60} />
        <div className="grid-2">
          <TextField label="Merek" value={brand} onChange={setBrand} maxLength={60} />
          <TextField label="Ukuran pelet" value={pellet} onChange={setPellet} placeholder="Contoh: 2 mm" maxLength={30} />
        </div>
        <div className="field">
          <span className="field-label">
            Jumlah pakan <span className="req">*</span>
          </span>
          <div className="row">
            <div className="grow">
              <NumberField label="" value={amount} onChange={setAmount} suffix={unit} error={errors.amountKg} placeholder={unit === 'kg' ? 'Contoh: 1,5' : 'Contoh: 500'} />
            </div>
            <div style={{ width: 120, marginTop: -6 }}>
              <Segmented options={[{ value: 'kg', label: 'kg' }, { value: 'g', label: 'gram' }]} value={unit} onChange={(v) => changeUnit(v as 'kg' | 'g')} />
            </div>
          </div>
        </div>
        <NumberField label="Estimasi jumlah ikan diberi pakan" value={fish} onChange={setFish} suffix="ekor" integer error={errors.fishCountEst} hint="Terisi otomatis dari populasi tercatat; ubah bila perlu." />
        <MoneyField label="Harga pakan per kg" value={price} onChange={setPrice} error={errors.pricePerKg} hint="Opsional. Dipakai untuk estimasi biaya pakan terpakai (bukan transaksi keuangan)." />
        <TextAreaField label="Catatan" value={notes} onChange={setNotes} placeholder="Contoh: nafsu makan baik, pakan habis < 10 menit" rows={2} />
      </div>
    </Sheet>
  );
}
