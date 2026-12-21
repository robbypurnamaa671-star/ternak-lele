import { useEffect, useState } from 'react';
import { Sheet } from '../components/Sheet';
import { Button } from '../components/ui';
import { SelectField, TextAreaField, TextField } from '../components/form';
import { EXPERIENCE, SCALES } from '../constants/options';
import type { BusinessScale, ExperienceLevel, UserProfile } from '../models/types';
import { saveProfile } from '../services/profile';
import { useSubmit } from '../hooks/useSubmit';

export function ProfileForm({ open, onClose, profile }: { open: boolean; onClose: () => void; profile: UserProfile }) {
  const [farmerName, setFarmerName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [location, setLocation] = useState('');
  const [experience, setExperience] = useState<ExperienceLevel>('belum');
  const [scale, setScale] = useState<BusinessScale>('belajar');
  const [notes, setNotes] = useState('');
  const { busy, run } = useSubmit();

  useEffect(() => {
    if (!open) return;
    setFarmerName(profile.farmerName);
    setBusinessName(profile.businessName);
    setLocation(profile.location);
    setExperience(profile.experience);
    setScale(profile.scale);
    setNotes(profile.notes);
  }, [open, profile]);

  const save = () =>
    run(async () => {
      await saveProfile({ farmerName, businessName, location, experience, scale, notes });
      onClose();
    }, 'Profil disimpan');

  return (
    <Sheet open={open} onClose={onClose} title="Edit profil" full footer={<Button block onClick={save} loading={busy}>Simpan profil</Button>}>
      <div className="stack">
        <div className="small subtle">Profil hanya disimpan di perangkat ini. Tidak ada akun atau pendaftaran.</div>
        <TextField label="Nama peternak" value={farmerName} onChange={setFarmerName} maxLength={60} />
        <TextField label="Nama usaha" value={businessName} onChange={setBusinessName} maxLength={80} placeholder="Contoh: Lele Berkah Mandiri" />
        <TextField label="Lokasi umum usaha" value={location} onChange={setLocation} maxLength={80} placeholder="Contoh: Kab. Bogor, Jawa Barat" />
        <SelectField label="Pengalaman budidaya" value={experience} onChange={setExperience} options={EXPERIENCE} />
        <SelectField label="Skala usaha" value={scale} onChange={setScale} options={SCALES} />
        <TextAreaField label="Catatan profil" value={notes} onChange={setNotes} rows={3} />
      </div>
    </Sheet>
  );
}
