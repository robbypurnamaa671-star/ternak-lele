import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ImagePlus, X } from 'lucide-react';
import { db } from '../db/db';
import { MAX_PHOTOS_PER_ENTRY, savePhoto } from '../services/photos';
import { toastError } from '../utils/toast';
import { Sheet } from './Sheet';

/** Menampilkan foto dari IndexedDB (Blob → object URL). */
export function PhotoImg({ id, alt = '', className }: { id: string; alt?: string; className?: string }) {
  const photo = useLiveQuery(() => db.photos.get(id), [id]);
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!photo?.blob) return;
    const u = URL.createObjectURL(photo.blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [photo]);
  if (!url) return <div className={className} style={{ background: 'var(--surface-2)', width: '100%', height: '100%' }} />;
  return <img src={url} alt={alt} className={className} loading="lazy" />;
}

export function PhotoGrid({ ids }: { ids: string[] }) {
  const [view, setView] = useState<string | null>(null);
  if (!ids.length) return null;
  return (
    <>
      <div className="photo-grid">
        {ids.map((id) => (
          <button key={id} type="button" className="photo-thumb" style={{ border: 0, padding: 0 }} onClick={() => setView(id)} aria-label="Lihat foto">
            <PhotoImg id={id} />
          </button>
        ))}
      </div>
      <Sheet open={!!view} onClose={() => setView(null)} title="Foto">
        {view && <PhotoImg id={view} className="mb-2" />}
      </Sheet>
    </>
  );
}

/**
 * Pemilih foto memakai pemilih file sistem (tanpa izin kamera/penyimpanan).
 * Foto dikompres sebelum disimpan untuk menghemat ruang perangkat.
 */
export function PhotoPicker({ value, onChange }: { value: string[]; onChange: (ids: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const pick = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      const room = MAX_PHOTOS_PER_ENTRY - value.length;
      const ids: string[] = [];
      for (const f of Array.from(files).slice(0, room)) ids.push(await savePhoto(f));
      onChange([...value, ...ids]);
    } catch (e) {
      toastError(e, 'Gagal menambahkan foto');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };
  return (
    <div className="field">
      <span className="field-label">Foto ({value.length}/{MAX_PHOTOS_PER_ENTRY})</span>
      <div className="photo-grid">
        {value.map((id) => (
          <div key={id} className="photo-thumb">
            <PhotoImg id={id} />
            <button type="button" className="remove" aria-label="Hapus foto" onClick={() => onChange(value.filter((x) => x !== id))}>
              <X size={14} />
            </button>
          </div>
        ))}
        {value.length < MAX_PHOTOS_PER_ENTRY && (
          <button type="button" className="photo-add" onClick={() => input.current?.click()} disabled={busy} aria-label="Tambah foto">
            <ImagePlus size={22} className={busy ? 'spin' : undefined} />
          </button>
        )}
      </div>
      <span className="hint">Foto dikecilkan otomatis (maks. 1280 px) dan disimpan hanya di perangkat ini.</span>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => pick(e.target.files)} />
    </div>
  );
}
