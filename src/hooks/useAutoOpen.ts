import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Membuka form secara otomatis bila URL berisi ?tambah=1 (dipakai oleh
 * tombol pintasan di Beranda), lalu menghapus parameter tersebut.
 */
export function useAutoOpen(param = 'tambah'): [boolean, (v: boolean) => void] {
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (params.get(param)) {
      setOpen(true);
      const next = new URLSearchParams(params);
      next.delete(param);
      setParams(next, { replace: true });
    }
  }, [params, param, setParams]);
  return [open, setOpen];
}
