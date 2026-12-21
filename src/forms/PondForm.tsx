import { useEffect, useMemo, useState } from 'react';
import { Sheet } from '../components/Sheet';
import { Button, Banner, Segmented } from '../components/ui';
import { CheckRow, DateField, FormSection, NumberField, SelectField, TextAreaField, TextField } from '../components/form';
import { POND_TYPES } from '../constants/options';
import type { Pond, PondShape, PondType } from '../models/types';
import { computePondVolumeL, createPond, updatePond } from '../services/ponds';
import { useSubmit } from '../hooks/useSubmit';
import { formatNumber, numToInput, parseNumber } from '../utils/format';

type LenUnit = 'm' | 'cm';

/** Konversi ke meter dari satuan yang dipilih pengguna. */
const toM = (v: string, u: LenUnit) => {
  const n = parseNumber(v);
  return n === undefined ? undefined : u === 'cm' ? n / 100 : n;
};
const fromM = (n: number | undefined, u: LenUnit) => (n === undefined ? '' : numToInput(u === 'cm' ? Math.round(n * 1000) / 10 : n));

export function PondForm({ open, onClose, pond, onSaved }: { open: boolean; onClose: () => void; pond?: Pond; onSaved?: (id: string) => void }) {
  const [unit, setUnit] = useState<LenUnit>('m');
  const [name, setName] = useState('');
  const [type, setType] = useState<PondType>('terpal');
  const [shape, setShape] = useState<PondShape>('persegi');
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [diameter, setDiameter] = useState('');
  const [depth, setDepth] = useState('');
  const [water, setWater] = useState('');
  const [manual, setManual] = useState(false);
  const [volume, setVolume] = useState('');
  const [capacity, setCapacity] = useState('');
  const [location, setLocation] = useState('');
  const [built, setBuilt] = useState('');
  const [notes, setNotes] = useState('');
  const { busy, errors, run } = useSubmit();

  useEffect(() => {
    if (!open) return;
    setUnit('m');
    setName(pond?.name ?? '');
    setType(pond?.type ?? 'terpal');
    setShape(pond?.shape ?? 'persegi');
    setLength(fromM(pond?.lengthM, 'm'));
    setWidth(fromM(pond?.widthM, 'm'));
    setDiameter(fromM(pond?.diameterM, 'm'));
    setDepth(fromM(pond?.depthM, 'm'));
    setWater(fromM(pond?.waterHeightM, 'm'));
    setManual(pond?.volumeManual ?? false);
    setVolume(pond?.volumeL ? String(pond.volumeL) : '');
    setCapacity(pond?.plannedCapacity ? String(pond.plannedCapacity) : '');
    setLocation(pond?.location ?? '');
    setBuilt(pond?.builtDate ?? '');
    setNotes(pond?.notes ?? '');
  }, [open, pond]);

  const changeUnit = (u: LenUnit) => {
    if (u === unit) return;
    const conv = (v: string) => fromM(toM(v, unit), u);
    setLength(conv(length));
    setWidth(conv(width));
    setDiameter(conv(diameter));
    setDepth(conv(depth));
    setWater(conv(water));
    setUnit(u);
  };

  const dims = {
    shape,
    lengthM: toM(length, unit),
    widthM: toM(width, unit),
    diameterM: toM(diameter, unit),
    depthM: toM(depth, unit),
    waterHeightM: toM(water, unit),
  };
  const autoVolume = useMemo(() => computePondVolumeL(dims), [shape, length, width, diameter, depth, water, unit]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = () =>
    run(async () => {
      const input = {
        name,
        type,
        ...dims,
        lengthM: shape === 'persegi' ? dims.lengthM : undefined,
        widthM: shape === 'persegi' ? dims.widthM : undefined,
        diameterM: shape === 'bulat' ? dims.diameterM : undefined,
        volumeManual: manual,
        volumeL: manual ? parseNumber(volume) : undefined,
        plannedCapacity: parseNumber(capacity),
        location,
        builtDate: built || undefined,
        notes,
      };
      if (pond) {
        await updatePond(pond.id, input);
        onSaved?.(pond.id);
      } else {
        const p = await createPond(input);
        onSaved?.(p.id);
      }
      onClose();
    }, pond ? 'Kolam diperbarui' : 'Kolam ditambahkan');

  const u = unit;
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={pond ? 'Edit kolam' : 'Tambah kolam'}
      full
      footer={
        <Button block onClick={save} loading={busy}>
          Simpan kolam
        </Button>
      }
    >
      <div className="stack">
        <TextField label="Nama kolam" required value={name} onChange={setName} placeholder="Contoh: Kolam Terpal A" error={errors.name} maxLength={60} />
        <SelectField label="Jenis kolam" value={type} onChange={setType} options={POND_TYPES} />

        <FormSection>Ukuran</FormSection>
        <div className="grid-2">
          <Segmented options={[{ value: 'persegi', label: 'Persegi' }, { value: 'bulat', label: 'Bulat' }]} value={shape} onChange={(v) => setShape(v as PondShape)} />
          <Segmented options={[{ value: 'm', label: 'Meter' }, { value: 'cm', label: 'cm' }]} value={unit} onChange={(v) => changeUnit(v as LenUnit)} />
        </div>
        {shape === 'persegi' ? (
          <div className="grid-2">
            <NumberField label="Panjang" value={length} onChange={setLength} suffix={u} error={errors.lengthM} placeholder="0" />
            <NumberField label="Lebar" value={width} onChange={setWidth} suffix={u} error={errors.widthM} placeholder="0" />
          </div>
        ) : (
          <NumberField label="Diameter" value={diameter} onChange={setDiameter} suffix={u} error={errors.diameterM} placeholder="0" />
        )}
        <div className="grid-2">
          <NumberField label="Kedalaman kolam" value={depth} onChange={setDepth} suffix={u} error={errors.depthM} placeholder="0" />
          <NumberField label="Tinggi air" value={water} onChange={setWater} suffix={u} error={errors.waterHeightM} placeholder="0" hint="Untuk menghitung volume" />
        </div>
        {!manual && (
          <Banner tone={autoVolume ? 'info' : 'neutral'}>
            {autoVolume ? (
              <>
                Volume air terhitung: <b>{formatNumber(autoVolume, 0)} liter</b> ({formatNumber(autoVolume / 1000, 2)} m³)
              </>
            ) : (
              'Isi ukuran dan tinggi air (atau kedalaman) untuk menghitung volume otomatis.'
            )}
          </Banner>
        )}
        <CheckRow checked={manual} onChange={setManual}>
          Isi volume air secara manual (misalnya kolam berbentuk tidak beraturan)
        </CheckRow>
        {manual && <NumberField label="Volume air" value={volume} onChange={setVolume} suffix="liter" error={errors.volumeL} integer />}
        <NumberField
          label="Kapasitas rencana"
          value={capacity}
          onChange={setCapacity}
          suffix="ekor"
          integer
          error={errors.plannedCapacity}
          hint="Jumlah ikan maksimal yang Anda rencanakan. Sesuaikan dengan sistem, aerasi, dan kemampuan mengelola air."
        />

        <FormSection>Lainnya</FormSection>
        <TextField label="Lokasi / posisi" value={location} onChange={setLocation} placeholder="Contoh: Belakang rumah, sebelah timur" maxLength={120} />
        <DateField label="Tanggal pembuatan" value={built} onChange={setBuilt} error={errors.builtDate} />
        <TextAreaField label="Catatan" value={notes} onChange={setNotes} placeholder="Catatan tambahan tentang kolam" />
      </div>
    </Sheet>
  );
}
