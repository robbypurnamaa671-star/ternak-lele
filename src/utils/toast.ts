export type ToastKind = 'success' | 'info' | 'error';

export interface Toast {
  id: number;
  kind: ToastKind;
  title: string;
  message?: string;
}

type Listener = (t: Toast) => void;
const listeners = new Set<Listener>();
let seq = 1;

export function toast(title: string, message?: string, kind: ToastKind = 'success') {
  const t: Toast = { id: seq++, kind, title, message };
  listeners.forEach((l) => l(t));
}

export function toastError(e: unknown, fallback = 'Terjadi kesalahan') {
  const msg = e instanceof Error ? e.message : String(e ?? '');
  toast(fallback, msg || undefined, 'error');
}

export function onToast(l: Listener): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}
