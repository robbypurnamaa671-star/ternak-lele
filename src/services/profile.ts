import { db, USER_TABLES } from '../db/db';
import type { UserProfile } from '../models/types';
import { optionalText } from './base';

export const EMPTY_PROFILE: UserProfile = {
  id: 'me',
  farmerName: '',
  businessName: '',
  location: '',
  experience: 'belum',
  scale: 'belajar',
  notes: '',
  updatedAt: 0,
};

export async function saveProfile(p: Omit<UserProfile, 'id' | 'updatedAt'>) {
  await db.profile.put({
    id: 'me',
    farmerName: optionalText(p.farmerName, 60),
    businessName: optionalText(p.businessName, 80),
    location: optionalText(p.location, 80),
    experience: p.experience,
    scale: p.scale,
    notes: optionalText(p.notes, 1000),
    updatedAt: Date.now(),
  });
}

/** Menghapus SEMUA data pengguna (dipakai oleh "Hapus semua data"). */
export async function wipeAllData() {
  await db.transaction('rw', USER_TABLES.map((t) => db.table(t)), async () => {
    for (const t of USER_TABLES) await db.table(t).clear();
  });
}
