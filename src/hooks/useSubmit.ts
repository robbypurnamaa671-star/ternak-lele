import { useCallback, useRef, useState } from 'react';
import { ValidationError } from '../services/base';
import { DuplicateError } from '../services/finance';
import { toast } from '../utils/toast';

/**
 * Menjalankan aksi simpan dengan status sibuk, umpan balik sukses/gagal, dan
 * pemetaan error validasi ke kolom form. Tombol simpan dinonaktifkan selama
 * proses berjalan sehingga data tidak tersimpan dua kali.
 */
export function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [duplicate, setDuplicate] = useState<string | null>(null);
  const running = useRef(false);

  const run = useCallback(async (fn: () => Promise<unknown>, successTitle?: string, successMsg?: string): Promise<boolean> => {
    if (running.current) return false;
    running.current = true;
    setBusy(true);
    setErrors({});
    setDuplicate(null);
    try {
      await fn();
      if (successTitle) toast(successTitle, successMsg);
      return true;
    } catch (e) {
      if (e instanceof ValidationError) {
        if (e.field) setErrors({ [e.field]: e.message });
        toast('Periksa kembali isian', e.message, 'error');
      } else if (e instanceof DuplicateError) {
        setDuplicate(e.message);
      } else {
        console.error(e);
        toast('Gagal menyimpan', e instanceof Error ? e.message : String(e), 'error');
      }
      return false;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }, []);

  return { busy, errors, setErrors, duplicate, clearDuplicate: () => setDuplicate(null), run };
}
