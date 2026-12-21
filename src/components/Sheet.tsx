import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useBackHandler } from '../hooks/backstack';
import { Button, IconButton } from './ui';
import { cx } from '../utils/cx';

let openCount = 0;

function useBodyLock(open: boolean) {
  useEffect(() => {
    if (!open) return;
    openCount++;
    document.body.style.overflow = 'hidden';
    return () => {
      openCount--;
      if (openCount <= 0) document.body.style.overflow = '';
    };
  }, [open]);
}

/** Bottom sheet: dipakai untuk form dan pilihan. Tombol Back Android menutupnya. */
export function Sheet({ open, onClose, title, children, footer, full }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; full?: boolean }) {
  useBackHandler(open, onClose);
  useBodyLock(open);
  if (!open) return null;
  return createPortal(
    <div className="overlay" role="dialog" aria-modal="true" aria-label={title}>
      <div className="backdrop" onClick={onClose} />
      <div className={cx('sheet', full && 'full')}>
        <div className="grabber" />
        <div className="sheet-head">
          <h2>{title}</h2>
          <IconButton label="Tutup" onClick={onClose}>
            <X size={22} />
          </IconButton>
        </div>
        <div className="sheet-body">{children}</div>
        {footer ? <div className="sheet-foot">{footer}</div> : <div style={{ height: 'var(--safe-bottom)' }} />}
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Ya, lanjutkan',
  cancelLabel = 'Batal',
  danger,
  onConfirm,
  onCancel,
  busy,
  children,
  confirmDisabled,
}: {
  open: boolean;
  title: string;
  message?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
  children?: ReactNode;
  confirmDisabled?: boolean;
}) {
  useBackHandler(open, onCancel);
  useBodyLock(open);
  if (!open) return null;
  return createPortal(
    <div className="dialog-wrap" role="alertdialog" aria-modal="true" aria-label={title}>
      <div className="backdrop" style={{ position: 'absolute', inset: 0, background: 'rgba(10,20,15,.5)' }} onClick={onCancel} />
      <div className="dialog">
        <h2>{title}</h2>
        {message && <div className="dialog-msg">{message}</div>}
        {children && <div className="mt-3">{children}</div>}
        <div className="dialog-actions">
          <Button variant="secondary" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={busy} disabled={confirmDisabled}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
