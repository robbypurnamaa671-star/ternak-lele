import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { isNative } from '../utils/platform';

/**
 * Menyimpan file teks. Di Android, file ditulis ke cache aplikasi (tanpa izin
 * penyimpanan), lalu lembar bagikan sistem memungkinkan pengguna menyimpannya
 * ke File, Google Drive, WhatsApp, email, dan lain-lain. Di browser langsung
 * terunduh.
 */
export async function exportTextFile(filename: string, content: string, mime: string): Promise<'shared' | 'downloaded'> {
  if (isNative()) {
    const res = await Filesystem.writeFile({ path: filename, data: content, directory: Directory.Cache, encoding: Encoding.UTF8 });
    try {
      await Share.share({ title: filename, files: [res.uri], dialogTitle: 'Simpan atau bagikan file' });
    } catch (e) {
      const msg = String((e as Error)?.message ?? e);
      if (!/cancel/i.test(msg)) throw e;
    }
    return 'shared';
  }
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'downloaded';
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result ?? ''));
    r.onerror = () => reject(r.error ?? new Error('Gagal membaca file.'));
    r.readAsText(file);
  });
}
