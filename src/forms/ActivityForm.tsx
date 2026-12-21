import { useEffect, useState } from 'react';
import { Sheet } from '../components/Sheet';
import { Banner, Button } from '../components/ui';
import { DateField, SelectField, SwitchRow, TextAreaField, TextField, TimeField } from '../components/form';
import { CyclePicker, PondPicker } from './CyclePicker';
import { ACTIVITY_TYPES, REPEAT_OPTIONS, labelOf } from '../constants/options';
import type { ActivityType, FarmingActivity } from '../models/types';
import { saveActivity } from '../services/activities';
import { ensureNotificationPermission, notificationPermission, type PermissionState } from '../services/notifications';
import { useSubmit } from '../hooks/useSubmit';
import { useSettings } from '../utils/settings';
import { today } from '../utils/dates';
import { toast } from '../utils/toast';

export function ActivityForm({ open, onClose, activity, date: initialDate }: { open: boolean; onClose: () => void; activity?: FarmingActivity; date?: string }) {
  const settings = useSettings();
  const [title, setTitle] = useState('');
  const [type, setType] = useState<ActivityType>('pakan');
  const [pond, setPond] = useState('');
  const [cycle, setCycle] = useState('');
  const [date, setDate] = useState(today());
  const [time, setTime] = useState('');
  const [repeat, setRepeat] = useState('0');
  const [until, setUntil] = useState('');
  const [reminder, setReminder] = useState(false);
  const [notes, setNotes] = useState('');
  const [perm, setPerm] = useState<PermissionState>('unsupported');
  const { busy, errors, run } = useSubmit();

  useEffect(() => {
    if (!open) return;
    setTitle(activity?.title ?? '');
    setType(activity?.type ?? 'pakan');
    setPond(activity?.pondId ?? '');
    setCycle(activity?.cycleId ?? '');
    setDate(activity?.date ?? initialDate ?? today());
    setTime(activity?.time ?? '');
    setRepeat(String(activity?.repeatEveryDays ?? 0));
    setUntil(activity?.repeatUntil ?? '');
    setReminder(activity?.reminder ?? false);
    setNotes(activity?.notes ?? '');
    notificationPermission().then(setPerm);
  }, [open, activity, initialDate]);

  const toggleReminder = async (on: boolean) => {
    if (!on) return setReminder(false);
    if (!time) setTime(settings.defaultReminderTime);
    const p = await ensureNotificationPermission();
    setPerm(p);
    if (p === 'denied') {
      toast('Izin notifikasi ditolak', 'Aktivitas tetap tersimpan di kalender, tetapi tanpa notifikasi. Izinkan di Pengaturan Android.', 'error');
    }
    setReminder(true);
  };

  const save = () =>
    run(async () => {
      await saveActivity(
        {
          title: title.trim() || labelOf(ACTIVITY_TYPES, type),
          type,
          pondId: pond || undefined,
          cycleId: cycle || undefined,
          date,
          time: time || undefined,
          repeatEveryDays: Number(repeat),
          repeatUntil: until || undefined,
          reminder,
          notes,
        },
        activity?.id,
      );
      onClose();
    }, activity ? 'Aktivitas diperbarui' : 'Aktivitas dijadwalkan');

  return (
    <Sheet open={open} onClose={onClose} title={activity ? 'Edit aktivitas' : 'Jadwalkan aktivitas'} full footer={<Button block onClick={save} loading={busy}>Simpan</Button>}>
      <div className="stack">
        <SelectField label="Jenis aktivitas" value={type} onChange={setType} options={ACTIVITY_TYPES} />
        <TextField label="Judul" value={title} onChange={setTitle} placeholder={labelOf(ACTIVITY_TYPES, type)} error={errors.title} maxLength={80} hint="Kosongkan untuk memakai nama jenis aktivitas." />
        <div className="grid-2">
          <DateField label={Number(repeat) ? 'Mulai tanggal' : 'Tanggal'} required value={date} onChange={setDate} error={errors.date} />
          <TimeField label="Jam" value={time} onChange={setTime} error={errors.time} />
        </div>
        <SelectField label="Pengulangan" value={repeat} onChange={setRepeat} options={REPEAT_OPTIONS.map((o) => ({ value: String(o.value), label: o.label }))} />
        {Number(repeat) > 0 && <DateField label="Berulang sampai (opsional)" value={until} onChange={setUntil} min={date} error={errors.repeatUntil} />}
        <PondPicker value={pond} onChange={setPond} optional label="Kolam (opsional)" />
        <CyclePicker value={cycle} onChange={setCycle} optional label="Siklus (opsional)" />
        <div className="card flat tight">
          <SwitchRow
            title="Pengingat notifikasi"
            description={!settings.notificationsEnabled ? 'Pengingat dimatikan di Pengaturan.' : perm === 'unsupported' ? 'Notifikasi hanya tersedia di aplikasi Android.' : 'Notifikasi lokal di perangkat ini pada jam yang dipilih.'}
            checked={reminder}
            onChange={toggleReminder}
          />
        </div>
        {reminder && perm === 'denied' && <Banner tone="warning">Izin notifikasi belum diberikan. Buka Pengaturan Android → Aplikasi → Ternak Lele → Notifikasi untuk mengizinkan.</Banner>}
        <TextAreaField label="Catatan" value={notes} onChange={setNotes} rows={2} />
      </div>
    </Sheet>
  );
}
