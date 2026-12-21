import { useEffect, useState } from 'react';
import { Sheet } from '../components/Sheet';
import { Button } from '../components/ui';
import { DateField, MoneyField, NumberField, SelectField, TextField } from '../components/form';
import { CYCLE_STATUSES, FEED_KINDS, STOCK_TYPES } from '../constants/options';
import type { CultivationCycle, CycleStatus, FeedKind, FeedType, FishStockRecord, StockChangeType } from '../models/types';
import { saveStockRecord, setCycleStatus } from '../services/cycles';
import { saveFeedType } from '../services/records';
import { useSubmit } from '../hooks/useSubmit';
import { today } from '../utils/dates';
import { moneyToInput, numToInput, parseNumber } from '../utils/format';

/** Mengubah status siklus secara manual (dengan tanggal dan catatan). */
export function StatusForm({ open, onClose, cycle }: { open: boolean; onClose: () => void; cycle: CultivationCycle }) {
  const [status, setStatus] = useState<CycleStatus>(cycle.status);
  const [date, setDate] = useState(today());
  const [note, setNote] = useState('');
  const { busy, run } = useSubmit();
  useEffect(() => {
    if (open) {
      setStatus(cycle.status);
      setDate(today());
      setNote('');
    }
  }, [open, cycle.status]);
  const save = () =>
    run(async () => {
      await setCycleStatus(cycle.id, status, date, note);
      onClose();
    }, 'Status siklus diperbarui');
  return (
    <Sheet open={open} onClose={onClose} title="Ubah status siklus" footer={<Button block onClick={save} loading={busy} disabled={status === cycle.status}>Simpan status</Button>}>
      <div className="stack">
        <SelectField label="Status baru" value={status} onChange={setStatus} options={CYCLE_STATUSES} />
        <DateField label="Tanggal perubahan" value={date} onChange={setDate} min={cycle.startDate} max={today()} />
        <TextField label="Catatan (opsional)" value={note} onChange={setNote} placeholder="Contoh: mulai pembesaran setelah sortir" maxLength={200} />
        {status === 'selesai' && <div className="small subtle">Menandai selesai tidak menghapus data apa pun. Anda masih bisa menambah catatan panen setelahnya.</div>}
      </div>
    </Sheet>
  );
}

/** Tebar tambahan, ikan dipindah keluar, atau koreksi populasi. */
export function StockForm({ open, onClose, cycleId, record }: { open: boolean; onClose: () => void; cycleId: string; record?: FishStockRecord }) {
  const [type, setType] = useState<StockChangeType>('tambah');
  const [date, setDate] = useState(today());
  const [count, setCount] = useState('');
  const [notes, setNotes] = useState('');
  const { busy, errors, run } = useSubmit();
  useEffect(() => {
    if (!open) return;
    setType(record?.type ?? 'tambah');
    setDate(record?.date ?? today());
    setCount(record ? String(record.count) : '');
    setNotes(record?.notes ?? '');
  }, [open, record]);
  const save = () =>
    run(async () => {
      await saveStockRecord({ cycleId, type, date, count: parseNumber(count) as number, notes }, record?.id);
      onClose();
    }, 'Perubahan populasi dicatat');
  return (
    <Sheet open={open} onClose={onClose} title="Perubahan populasi" footer={<Button block onClick={save} loading={busy}>Simpan</Button>}>
      <div className="stack">
        <SelectField label="Jenis perubahan" value={type} onChange={setType} options={STOCK_TYPES} />
        <div className="grid-2">
          <DateField label="Tanggal" value={date} onChange={setDate} error={errors.date} max={today()} />
          <NumberField label="Jumlah" required value={count} onChange={setCount} suffix="ekor" integer error={errors.count} />
        </div>
        <TextField label="Catatan" value={notes} onChange={setNotes} maxLength={500} placeholder="Contoh: hasil sortir dipindah ke Kolam B" />
        <div className="small subtle">Kematian dan panen dicatat di menu masing-masing, tidak perlu dicatat di sini.</div>
      </div>
    </Sheet>
  );
}

/** Daftar jenis pakan milik pengguna (untuk mempercepat pencatatan). */
export function FeedTypeForm({ open, onClose, feedType }: { open: boolean; onClose: () => void; feedType?: FeedType }) {
  const [name, setName] = useState('');
  const [kind, setKind] = useState<FeedKind>('pelet_apung');
  const [brand, setBrand] = useState('');
  const [pellet, setPellet] = useState('');
  const [protein, setProtein] = useState('');
  const [price, setPrice] = useState('');
  const { busy, errors, run } = useSubmit();
  useEffect(() => {
    if (!open) return;
    setName(feedType?.name ?? '');
    setKind(feedType?.kind ?? 'pelet_apung');
    setBrand(feedType?.brand ?? '');
    setPellet(feedType?.pelletSize ?? '');
    setProtein(numToInput(feedType?.proteinPct));
    setPrice(moneyToInput(feedType?.pricePerKg));
  }, [open, feedType]);
  const save = () =>
    run(async () => {
      await saveFeedType({ name, kind, brand, pelletSize: pellet, proteinPct: parseNumber(protein), pricePerKg: parseNumber(price) }, feedType?.id);
      onClose();
    }, feedType ? 'Jenis pakan diperbarui' : 'Jenis pakan ditambahkan');
  return (
    <Sheet open={open} onClose={onClose} title={feedType ? 'Edit jenis pakan' : 'Tambah jenis pakan'} footer={<Button block onClick={save} loading={busy}>Simpan</Button>}>
      <div className="stack">
        <TextField label="Nama pakan" required value={name} onChange={setName} placeholder="Contoh: Pelet starter" error={errors.name} maxLength={60} />
        <SelectField label="Bentuk" value={kind} onChange={setKind} options={FEED_KINDS} />
        <div className="grid-2">
          <TextField label="Merek" value={brand} onChange={setBrand} maxLength={60} />
          <TextField label="Ukuran pelet" value={pellet} onChange={setPellet} placeholder="Contoh: 1–2 mm" maxLength={30} />
        </div>
        <div className="grid-2">
          <NumberField label="Protein (dari label)" value={protein} onChange={setProtein} suffix="%" error={errors.proteinPct} />
          <MoneyField label="Harga per kg" value={price} onChange={setPrice} error={errors.pricePerKg} />
        </div>
        <div className="small subtle">Harga dipakai untuk estimasi biaya pakan terpakai. Pembelian pakan tetap dicatat di Keuangan.</div>
      </div>
    </Sheet>
  );
}
