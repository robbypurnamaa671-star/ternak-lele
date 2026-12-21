import { useEffect, useState } from 'react';
import { Sheet } from '../components/Sheet';
import { Banner, Button } from '../components/ui';
import { CheckRow, DateField, FormSection, MoneyField, NumberField, SelectField, TextAreaField, TextField } from '../components/form';
import { CYCLE_STATUSES } from '../constants/options';
import { SPECIES } from '../constants/species';
import type { CultivationCycle, CycleStatus } from '../models/types';
import { createCycle, updateCycle } from '../services/cycles';
import { usePonds } from '../hooks/data';
import { useSubmit } from '../hooks/useSubmit';
import { addDays, today } from '../utils/dates';
import { formatRupiah, moneyToInput, numToInput, parseNumber } from '../utils/format';

export function CycleForm({ open, onClose, cycle, pondId, onSaved }: { open: boolean; onClose: () => void; cycle?: CultivationCycle; pondId?: string; onSaved?: (id: string) => void }) {
  const ponds = usePonds(true);
  const [name, setName] = useState('');
  const [pond, setPond] = useState('');
  const [species, setSpecies] = useState('sangkuriang');
  const [start, setStart] = useState(today());
  const [seedCount, setSeedCount] = useState('');
  const [seedSize, setSeedSize] = useState('');
  const [seedWeight, setSeedWeight] = useState('');
  const [price, setPrice] = useState('');
  const [source, setSource] = useState('');
  const [targetW, setTargetW] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [status, setStatus] = useState<CycleStatus>('persiapan');
  const [notes, setNotes] = useState('');
  const [recordExpense, setRecordExpense] = useState(true);
  const { busy, errors, run } = useSubmit();

  useEffect(() => {
    if (!open) return;
    setName(cycle?.name ?? `Siklus ${new Date().toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })}`);
    setPond(cycle?.pondId ?? pondId ?? '');
    setSpecies(cycle?.speciesId ?? 'sangkuriang');
    setStart(cycle?.startDate ?? today());
    setSeedCount(cycle ? String(cycle.seedCount) : '');
    setSeedSize(cycle?.seedSize ?? '');
    setSeedWeight(numToInput(cycle?.seedWeightG));
    setPrice(moneyToInput(cycle?.seedPricePerFish));
    setSource(cycle?.seedSource ?? '');
    setTargetW(numToInput(cycle?.targetWeightG));
    setTargetDate(cycle?.targetHarvestDate ?? '');
    setStatus(cycle?.status ?? 'persiapan');
    setNotes(cycle?.notes ?? '');
    setRecordExpense(cycle ? !!cycle.seedExpenseId : true);
  }, [open, cycle, pondId]);

  useEffect(() => {
    if (open && !pond && ponds?.length) {
      const active = ponds.filter((p) => !p.archived);
      if (active.length === 1) setPond(active[0].id);
    }
  }, [open, pond, ponds]);

  const seedN = parseNumber(seedCount);
  const priceN = parseNumber(price);
  const seedTotal = seedN && priceN ? seedN * priceN : 0;

  const save = () =>
    run(async () => {
      const input = {
        name,
        pondId: pond,
        speciesId: species,
        startDate: start,
        seedCount: seedN as number,
        seedSize,
        seedWeightG: parseNumber(seedWeight),
        seedPricePerFish: priceN,
        seedSource: source,
        targetWeightG: parseNumber(targetW),
        targetHarvestDate: targetDate || undefined,
        status,
        notes,
        recordSeedExpense: recordExpense,
      };
      if (cycle) {
        await updateCycle(cycle.id, input);
        onSaved?.(cycle.id);
      } else {
        const c = await createCycle(input);
        onSaved?.(c.id);
      }
      onClose();
    }, cycle ? 'Siklus diperbarui' : 'Siklus dibuat');

  const pondOptions = (ponds ?? []).filter((p) => !p.archived || p.id === pond).map((p) => ({ value: p.id, label: p.name + (p.archived ? ' (diarsipkan)' : '') }));

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={cycle ? 'Edit siklus' : 'Siklus budidaya baru'}
      full
      footer={
        <Button block onClick={save} loading={busy} disabled={!pondOptions.length}>
          Simpan siklus
        </Button>
      }
    >
      <div className="stack">
        {!pondOptions.length && <Banner tone="warning">Tambahkan kolam terlebih dahulu di menu Budidaya → Kolam.</Banner>}
        <TextField label="Nama siklus" required value={name} onChange={setName} error={errors.name} maxLength={60} />
        <SelectField label="Kolam" required value={pond} onChange={setPond} options={pondOptions} placeholder="Pilih kolam" error={errors.pondId} />
        <SelectField label="Jenis lele" value={species} onChange={setSpecies} options={SPECIES.map((s) => ({ value: s.id, label: s.name }))} />
        <DateField label="Tanggal mulai" required value={start} onChange={setStart} error={errors.startDate} />
        <SelectField label="Status awal" value={status} onChange={setStatus} options={CYCLE_STATUSES} />

        <FormSection>Benih</FormSection>
        <NumberField label="Jumlah benih awal" required value={seedCount} onChange={setSeedCount} suffix="ekor" integer error={errors.seedCount} placeholder="Contoh: 2000" />
        <div className="grid-2">
          <TextField label="Ukuran benih" value={seedSize} onChange={setSeedSize} placeholder="Contoh: 5–7 cm" maxLength={40} />
          <NumberField label="Berat rata-rata" value={seedWeight} onChange={setSeedWeight} suffix="g" error={errors.seedWeightG} hint="Opsional, untuk FCR" />
        </div>
        <MoneyField label="Harga benih per ekor" value={price} onChange={setPrice} error={errors.seedPricePerFish} />
        <TextField label="Sumber pembelian benih" value={source} onChange={setSource} placeholder="Nama pembenih / toko" maxLength={80} />
        {seedTotal > 0 && (
          <CheckRow checked={recordExpense} onChange={setRecordExpense}>
            Catat pembelian benih sebagai pengeluaran: <b>{formatRupiah(seedTotal)}</b>
          </CheckRow>
        )}

        <FormSection>Target</FormSection>
        <div className="grid-2">
          <NumberField label="Target berat panen" value={targetW} onChange={setTargetW} suffix="g/ekor" error={errors.targetWeightG} placeholder="Contoh: 125" />
          <DateField label="Target waktu panen" value={targetDate} onChange={setTargetDate} min={start} error={errors.targetHarvestDate} />
        </div>
        {!targetDate && start && (
          <button type="button" className="btn btn-soft sm" onClick={() => setTargetDate(addDays(start, 90))}>
            Isi perkiraan 90 hari dari tanggal mulai
          </button>
        )}
        <Banner tone="neutral">
          Target hanya perkiraan. Lama pemeliharaan sangat dipengaruhi ukuran benih, pakan, kepadatan, dan kualitas air. Status siklus tidak akan berubah otomatis berdasarkan tanggal.
        </Banner>
        <TextAreaField label="Catatan" value={notes} onChange={setNotes} />
      </div>
    </Sheet>
  );
}
