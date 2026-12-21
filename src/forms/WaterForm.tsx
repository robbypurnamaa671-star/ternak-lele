import { useEffect, useState } from 'react';
import { Sheet } from '../components/Sheet';
import { Banner, Button } from '../components/ui';
import { DateField, FormSection, NumberField, SelectField, TextAreaField, TimeField } from '../components/form';
import { CyclePicker, PondPicker } from './CyclePicker';
import type { GeneralCondition, WaterColor, WaterQualityRecord, WaterSmell } from '../models/types';
import { CONDITIONS, WATER_COLORS, WATER_SMELLS, ACTIVE_STATUSES } from '../constants/options';
import { checkRange, rangeLabel, WATER_PARAMS, type WaterParam } from '../constants/water';
import { saveWater } from '../services/records';
import { useSubmit } from '../hooks/useSubmit';
import { useSettings } from '../utils/settings';
import { nowTime, today } from '../utils/dates';
import { numToInput, parseNumber } from '../utils/format';
import { db } from '../db/db';

export function WaterForm({ open, onClose, record, pondId }: { open: boolean; onClose: () => void; record?: WaterQualityRecord; pondId?: string }) {
  const { waterRanges } = useSettings();
  const [pond, setPond] = useState('');
  const [cycle, setCycle] = useState('');
  const [date, setDate] = useState(today());
  const [time, setTime] = useState(nowTime());
  const [vals, setVals] = useState<Record<WaterParam, string>>({ temperatureC: '', ph: '', doMgL: '', ammoniaMgL: '', nitriteMgL: '' });
  const [color, setColor] = useState<WaterColor>('');
  const [smell, setSmell] = useState<WaterSmell>('');
  const [condition, setCondition] = useState<GeneralCondition>('');
  const [notes, setNotes] = useState('');
  const { busy, errors, run } = useSubmit();

  useEffect(() => {
    if (!open) return;
    setPond(record?.pondId ?? pondId ?? '');
    setCycle(record?.cycleId ?? '');
    setDate(record?.date ?? today());
    setTime(record?.time ?? nowTime());
    setVals({
      temperatureC: numToInput(record?.temperatureC),
      ph: numToInput(record?.ph),
      doMgL: numToInput(record?.doMgL),
      ammoniaMgL: numToInput(record?.ammoniaMgL),
      nitriteMgL: numToInput(record?.nitriteMgL),
    });
    setColor(record?.color ?? '');
    setSmell(record?.smell ?? '');
    setCondition(record?.condition ?? '');
    setNotes(record?.notes ?? '');
  }, [open, record, pondId]);

  // Tautkan otomatis ke siklus aktif di kolam yang dipilih.
  useEffect(() => {
    if (!open || record || !pond) return;
    db.cycles
      .where('pondId')
      .equals(pond)
      .toArray()
      .then((cs) => {
        const active = cs.filter((c) => ACTIVE_STATUSES.includes(c.status)).sort((a, b) => b.startDate.localeCompare(a.startDate));
        setCycle(active[0]?.id ?? '');
      });
  }, [open, record, pond]);

  const outOfRange = WATER_PARAMS.filter((p) => {
    const st = checkRange(parseNumber(vals[p.key]), waterRanges[p.key]);
    return st === 'rendah' || st === 'tinggi';
  });

  const save = () =>
    run(async () => {
      await saveWater(
        {
          pondId: pond,
          cycleId: cycle || undefined,
          date,
          time,
          temperatureC: parseNumber(vals.temperatureC),
          ph: parseNumber(vals.ph),
          doMgL: parseNumber(vals.doMgL),
          ammoniaMgL: parseNumber(vals.ammoniaMgL),
          nitriteMgL: parseNumber(vals.nitriteMgL),
          color,
          smell,
          condition,
          notes,
        },
        record?.id,
      );
      onClose();
    }, record ? 'Catatan air diperbarui' : 'Kondisi air dicatat');

  return (
    <Sheet open={open} onClose={onClose} title={record ? 'Edit catatan air' : 'Catat kualitas air'} full footer={<Button block variant="water" onClick={save} loading={busy}>Simpan</Button>}>
      <div className="stack">
        <PondPicker value={pond} onChange={setPond} error={errors.pondId} />
        <CyclePicker value={cycle} onChange={setCycle} optional label="Siklus (opsional)" />
        <div className="grid-2">
          <DateField label="Tanggal" required value={date} onChange={setDate} error={errors.date} max={today()} />
          <TimeField label="Waktu" value={time} onChange={setTime} error={errors.time} />
        </div>

        <FormSection>Hasil pengukuran</FormSection>
        <Banner>Isi hanya parameter yang benar-benar Anda ukur dengan alat (termometer, pH meter, DO meter, test kit). Kosongkan bila tidak diukur — aplikasi tidak akan menebak nilainya.</Banner>
        <div className="grid-2">
          {WATER_PARAMS.map((p) => {
            const st = checkRange(parseNumber(vals[p.key]), waterRanges[p.key]);
            const hint = st === 'rendah' ? 'Di bawah referensi' : st === 'tinggi' ? 'Di atas referensi' : `Ref: ${rangeLabel(waterRanges[p.key], p.unit)}`;
            return (
              <NumberField
                key={p.key}
                label={p.short}
                value={vals[p.key]}
                onChange={(v) => setVals((s) => ({ ...s, [p.key]: v }))}
                suffix={p.unit || undefined}
                error={errors[p.key] ?? (st === 'rendah' || st === 'tinggi' ? hint : undefined)}
                hint={hint}
              />
            );
          })}
        </div>
        {outOfRange.length > 0 && (
          <Banner tone="warning" title="Ada nilai di luar rentang referensi">
            {outOfRange.map((p) => p.short).join(', ')}. Ukur ulang untuk memastikan, lalu lihat panduan tindakan awal di halaman Kualitas Air.
          </Banner>
        )}

        <FormSection>Pengamatan (penilaian visual)</FormSection>
        <div className="grid-2">
          <SelectField label="Warna air" value={color} onChange={setColor} options={WATER_COLORS} />
          <SelectField label="Bau air" value={smell} onChange={setSmell} options={WATER_SMELLS} />
        </div>
        <SelectField label="Kondisi umum (penilaian Anda)" value={condition} onChange={setCondition} options={CONDITIONS} />
        <TextAreaField label="Catatan" value={notes} onChange={setNotes} rows={2} placeholder="Contoh: banyak busa, ikan sering naik ke permukaan pagi hari" />
      </div>
    </Sheet>
  );
}
