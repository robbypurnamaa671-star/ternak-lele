import { useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { SelectField } from '../components/form';
import { Banner } from '../components/ui';
import { ACTIVE_STATUSES } from '../constants/options';

/**
 * Memilih siklus budidaya. Hanya siklus aktif yang ditawarkan, ditambah siklus
 * yang sedang dipakai catatan yang diedit. Bila hanya ada satu siklus aktif,
 * siklus itu langsung dipilih.
 */
export function CyclePicker({ value, onChange, error, optional, label = 'Siklus budidaya', includeAll, placeholder }: { value: string; onChange: (v: string) => void; error?: string; optional?: boolean; label?: string; includeAll?: boolean; placeholder?: string }) {
  const options = useLiveQuery(async () => {
    const [cycles, ponds] = await Promise.all([db.cycles.toArray(), db.ponds.toArray()]);
    const pondName = new Map(ponds.map((p) => [p.id, p.name]));
    return cycles
      .filter((c) => includeAll || ACTIVE_STATUSES.includes(c.status) || c.id === value)
      .sort((a, b) => b.startDate.localeCompare(a.startDate))
      .map((c) => ({ value: c.id, label: `${c.name} · ${pondName.get(c.pondId) ?? 'Kolam'}` }));
  }, [value, includeAll]);

  useEffect(() => {
    if (!optional && !value && options?.length === 1) onChange(options[0].value);
  }, [options, value, optional, onChange]);

  if (options && !options.length && !optional) {
    return <Banner tone="warning">Belum ada siklus aktif. Buat siklus budidaya terlebih dahulu di menu Budidaya → Siklus.</Banner>;
  }
  return <SelectField label={label} required={!optional} value={value} onChange={onChange} options={options ?? []} placeholder={placeholder ?? (optional ? 'Tidak terkait siklus' : 'Pilih siklus')} error={error} />;
}

export function PondPicker({ value, onChange, error, optional, label = 'Kolam', placeholder }: { value: string; onChange: (v: string) => void; error?: string; optional?: boolean; label?: string; placeholder?: string }) {
  const options = useLiveQuery(async () => (await db.ponds.toArray()).filter((p) => !p.archived || p.id === value).map((p) => ({ value: p.id, label: p.name })), [value]);
  useEffect(() => {
    if (!optional && !value && options?.length === 1) onChange(options[0].value);
  }, [options, value, optional, onChange]);
  if (options && !options.length && !optional) {
    return <Banner tone="warning">Belum ada kolam. Tambahkan kolam terlebih dahulu.</Banner>;
  }
  return <SelectField label={label} required={!optional} value={value} onChange={onChange} options={options ?? []} placeholder={placeholder ?? (optional ? 'Tidak terkait kolam' : 'Pilih kolam')} error={error} />;
}
