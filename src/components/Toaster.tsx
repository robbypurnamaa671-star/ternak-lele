import { useEffect, useState } from 'react';
import { CheckCircle2, Info, TriangleAlert } from 'lucide-react';
import { onToast, type Toast } from '../utils/toast';
import { cx } from '../utils/cx';

/** Umpan balik sukses/gagal singkat di bagian atas layar. */
export function Toaster() {
  const [items, setItems] = useState<Toast[]>([]);
  useEffect(
    () =>
      onToast((t) => {
        setItems((prev) => [...prev.slice(-1), t]);
        setTimeout(() => setItems((prev) => prev.filter((x) => x.id !== t.id)), t.kind === 'error' ? 4000 : 2400);
      }),
    [],
  );
  if (!items.length) return null;
  return (
    <div className="toasts" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={cx('toast', t.kind)} onClick={() => setItems((p) => p.filter((x) => x.id !== t.id))}>
          {t.kind === 'error' ? <TriangleAlert size={18} /> : t.kind === 'info' ? <Info size={18} /> : <CheckCircle2 size={18} />}
          <div style={{ minWidth: 0 }}>
            <div className="t-title">{t.title}</div>
            {t.message && <div className="t-msg">{t.message}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}
