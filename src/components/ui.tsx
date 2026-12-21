import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { ChevronRight, Info, Loader2, AlertTriangle, CheckCircle2, OctagonAlert, Search, X } from 'lucide-react';
import { cx } from '../utils/cx';

// ------------------------------------------------------------ Button

type Variant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger' | 'danger-soft' | 'water';

export function Button({
  variant = 'primary',
  size,
  block,
  loading,
  icon,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm'; block?: boolean; loading?: boolean; icon?: ReactNode }) {
  return (
    <button type={type} className={cx('btn', `btn-${variant}`, size, block && 'block', className)} disabled={disabled || loading} {...rest}>
      {loading ? <Loader2 size={18} className="spin" /> : icon}
      {children}
    </button>
  );
}

export function IconButton({ label, children, className, filled, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; filled?: boolean }) {
  return (
    <button type="button" aria-label={label} title={label} className={cx('icon-btn', filled && 'filled', className)} {...rest}>
      {children}
    </button>
  );
}

// ------------------------------------------------------------ Card & section

export function Card({ children, className, onClick, flat, tight }: { children: ReactNode; className?: string; onClick?: () => void; flat?: boolean; tight?: boolean }) {
  if (onClick) {
    return (
      <div role="button" tabIndex={0} className={cx('card clickable', flat && 'flat', tight && 'tight', className)} onClick={onClick} onKeyDown={(e) => (e.key === 'Enter' ? onClick() : undefined)}>
        {children}
      </div>
    );
  }
  return <div className={cx('card', flat && 'flat', tight && 'tight', className)}>{children}</div>;
}

export function Section({ title, action, onAction, children, className }: { title: string; action?: string; onAction?: () => void; children: ReactNode; className?: string }) {
  return (
    <section className={className}>
      <div className="section-title">
        <h2>{title}</h2>
        {action && onAction && (
          <button type="button" className="link" onClick={onAction}>
            {action}
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

// ------------------------------------------------------------ Stat

export type Tone = 'green' | 'water' | 'warning' | 'danger' | 'neutral';

export function StatCard({ icon, label, value, sub, tone = 'green', onClick }: { icon: ReactNode; label: string; value: ReactNode; sub?: ReactNode; tone?: Tone; onClick?: () => void }) {
  const Comp = onClick ? 'button' : 'div';
  return (
    <Comp type={onClick ? 'button' : undefined} onClick={onClick} className={cx('stat', tone !== 'green' && tone)} style={onClick ? { border: 0, textAlign: 'left' } : undefined}>
      <span className="stat-icon">{icon}</span>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {sub && <span className="stat-sub">{sub}</span>}
    </Comp>
  );
}

export function Badge({ children, tone }: { children: ReactNode; tone?: 'green' | 'blue' | 'warning' | 'danger' }) {
  return <span className={cx('badge', tone)}>{children}</span>;
}

export function ProgressBar({ value, water }: { value: number; water?: boolean }) {
  const v = Math.max(0, Math.min(100, value || 0));
  return (
    <div className={cx('progress', water && 'water')} role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${v}%` }} />
    </div>
  );
}

// ------------------------------------------------------------ Lists

export function List({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('list', className)}>{children}</div>;
}

export function ListItem({
  icon,
  tone,
  title,
  subtitle,
  right,
  onClick,
  chevron,
}: {
  icon?: ReactNode;
  tone?: 'water' | 'warning' | 'danger' | 'neutral';
  title: ReactNode;
  subtitle?: ReactNode;
  right?: ReactNode;
  onClick?: () => void;
  chevron?: boolean;
}) {
  const content = (
    <>
      {icon && <span className={cx('li-icon', tone)}>{icon}</span>}
      <span className="grow">
        <span className="li-title" style={{ display: 'block' }}>
          {title}
        </span>
        {subtitle && (
          <span className="li-sub" style={{ display: 'block' }}>
            {subtitle}
          </span>
        )}
      </span>
      {right && <span className="li-right">{right}</span>}
      {(chevron ?? !!onClick) && <ChevronRight size={18} className="subtle" style={{ flexShrink: 0 }} />}
    </>
  );
  if (onClick)
    return (
      <button type="button" className="list-item" onClick={onClick}>
        {content}
      </button>
    );
  return <div className="list-item">{content}</div>;
}

export function KV({ k, v }: { k: ReactNode; v: ReactNode }) {
  return (
    <div className="kv">
      <span className="k">{k}</span>
      <span className="v">{v}</span>
    </div>
  );
}

// ------------------------------------------------------------ Empty, banner, loading

export function EmptyState({ icon, title, message, action }: { icon: ReactNode; title: string; message?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function Banner({ tone = 'info', title, children, icon, action }: { tone?: 'info' | 'warning' | 'danger' | 'success' | 'neutral'; title?: ReactNode; children?: ReactNode; icon?: ReactNode; action?: ReactNode }) {
  const Icon = tone === 'warning' ? AlertTriangle : tone === 'danger' ? OctagonAlert : tone === 'success' ? CheckCircle2 : Info;
  return (
    <div className={cx('banner', tone !== 'info' && tone)} role={tone === 'danger' || tone === 'warning' ? 'alert' : undefined}>
      <span className="banner-icon">{icon ?? <Icon size={18} />}</span>
      <div className="grow">
        {title && <div className="bold">{title}</div>}
        {children && <div>{children}</div>}
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  );
}

export function Skeleton({ height = 80 }: { height?: number }) {
  return <div className="skeleton" style={{ height }} />;
}

export function Loading({ label = 'Memuat…' }: { label?: string }) {
  return (
    <div className="page">
      <div className="stack" aria-busy="true" aria-label={label}>
        <Skeleton height={44} />
        <Skeleton height={140} />
        <div className="grid-2">
          <Skeleton height={90} />
          <Skeleton height={90} />
        </div>
        <Skeleton height={200} />
      </div>
    </div>
  );
}

// ------------------------------------------------------------ Segmented, chips, search

export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="segmented" role="tablist">
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={o.value === value} className={cx(o.value === value && 'active')} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Chips<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="chips">
      {options.map((o) => (
        <button key={o.value} type="button" className={cx('chip', o.value === value && 'active')} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder = 'Cari…' }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="search">
      <Search size={18} />
      <input className="input" type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} enterKeyHint="search" />
      {value && (
        <button type="button" className="icon-btn" aria-label="Hapus pencarian" onClick={() => onChange('')} style={{ position: 'absolute', right: 2, top: 2 }}>
          <X size={18} />
        </button>
      )}
    </div>
  );
}
