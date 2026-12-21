import { db } from '../db/db';
import { uid } from '../utils/id';

/** Sisi terpanjang foto setelah dikecilkan; menjaga database tetap ringan. */
const MAX_SIDE = 1280;
const QUALITY = 0.78;
export const MAX_PHOTOS_PER_ENTRY = 4;

function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('File ini bukan gambar yang didukung.'));
    };
    img.src = url;
  });
}

/**
 * Mengecilkan dan mengompres foto, lalu menyimpannya sebagai Blob di
 * IndexedDB. Foto dipilih lewat pemilih sistem, jadi tidak perlu izin kamera
 * atau penyimpanan.
 */
export async function savePhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Pilih file gambar.');
  const img = await loadImage(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Gagal memproses gambar.');
  ctx.drawImage(img, 0, 0, w, h);
  const blob: Blob = await new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Gagal mengompres gambar.'))), 'image/jpeg', QUALITY),
  );
  const id = uid('ph_');
  await db.photos.add({ id, blob, width: w, height: h, size: blob.size, createdAt: Date.now() });
  return id;
}

export async function deletePhotos(ids: string[]) {
  if (ids.length) await db.photos.bulkDelete(ids);
}

/** Menghapus foto yang tidak lagi dipakai jurnal mana pun. */
export async function cleanupOrphanPhotos(): Promise<number> {
  const used = new Set<string>();
  await db.journal.each((j) => j.photoIds.forEach((p) => used.add(p)));
  const all = (await db.photos.toCollection().primaryKeys()) as string[];
  // Foto yang baru dibuat (< 1 jam) mungkin sedang dipakai form yang belum disimpan.
  const recent = new Set((await db.photos.where('createdAt').above(Date.now() - 3600_000).primaryKeys()) as string[]);
  const orphan = all.filter((id) => !used.has(id) && !recent.has(id));
  await db.photos.bulkDelete(orphan);
  return orphan.length;
}

export async function photoStorageBytes(): Promise<{ count: number; bytes: number }> {
  let bytes = 0;
  let count = 0;
  await db.photos.each((p) => {
    bytes += p.size || p.blob?.size || 0;
    count++;
  });
  return { count, bytes };
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const m = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(dataUrl);
  if (!m) throw new Error('Data gambar tidak valid');
  const mime = m[1] || 'application/octet-stream';
  if (!m[2]) return new Blob([decodeURIComponent(m[3])], { type: mime });
  const bin = atob(m[3]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}
