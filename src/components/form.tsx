import { useId, type ReactNode } from 'react';
import { cx } from '../utils/cx';
import type { Option } from '../constants/options';

export function Field({ label, hint, error, required, children, htmlFor }: { label: ReactNode; hint?: ReactNode; error?: string; required?: boolean; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="field">
      <label htmlFor={htmlFor}>
        {label}
        {required && <span className="req"> *</span>}
      </label>
      {children}
      {error ? <span className="error">{error}</span> : hint ? <span className="hint">{hint}</span> : null}
    </div>
  );
}

interface BaseProps {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
}

export function TextField({ label, hint, error, required, value, onChange, placeholder, maxLength = 120, autoFocus }: BaseProps & { value: string; onChange: (v: string) => void; placeholder?: string; maxLength?: number; autoFocus?: boolean }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={id}>
      <input id={id} className={cx('input', error && 'invalid')} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} maxLength={maxLength} autoFocus={autoFocus} enterKeyHint="next" />
    </Field>
  );
}

export function TextAreaField({ label, hint, error, required, value, onChange, placeholder, maxLength = 2000, rows = 3 }: BaseProps & { value: string; onChange: (v: string) => void; placeholder?: string; maxLength?: number; rows?: number }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={id}>
      <textarea id={id} className={cx('textarea', error && 'invalid')} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} maxLength={maxLength} rows={rows} />
    </Field>
  );
}

/**
 * Input angka berbasis teks agar pengguna bisa mengetik koma desimal ala
 * Indonesia ("1,5"). Nilai di-parse saat disimpan (utils/format.parseNumber).
 */
export function NumberField({
  label,
  hint,
  error,
  required,
  value,
  onChange,
  placeholder,
  suffix,
  prefix,
  integer,
}: BaseProps & { value: string; onChange: (v: string) => void; placeholder?: string; suffix?: string; prefix?: string; integer?: boolean }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={id}>
      <div className="input-wrap">
        {prefix && <span className="prefix">{prefix}</span>}
        <input
          id={id}
          className={cx('input num', prefix && 'has-prefix', suffix && 'has-suffix', error && 'invalid')}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(integer ? /[^\d.]/g : /[^\d.,-]/g, ''))}
          inputMode={integer ? 'numeric' : 'decimal'}
          placeholder={placeholder}
          enterKeyHint="next"
          autoComplete="off"
        />
        {suffix && <span className="suffix">{suffix}</span>}
      </div>
    </Field>
  );
}

/** Input uang Rupiah dengan pemisah ribuan otomatis. */
export function MoneyField({ label, hint, error, required, value, onChange, placeholder }: BaseProps & { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={id}>
      <div className="input-wrap">
        <span className="prefix">Rp</span>
        <input
          id={id}
          className={cx('input num has-prefix', error && 'invalid')}
          value={value}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 13);
            onChange(digits ? Number(digits).toLocaleString('id-ID') : '');
          }}
          inputMode="numeric"
          placeholder={placeholder ?? '0'}
          autoComplete="off"
        />
      </div>
    </Field>
  );
}

export function SelectField<T extends string>({ label, hint, error, required, value, onChange, options, placeholder }: BaseProps & { value: T; onChange: (v: T) => void; options: Option<T>[]; placeholder?: string }) {
  const id = useId();
  return (
    <Field label={label} hint={hint ?? options.find((o) => o.value === value)?.hint} error={error} required={required} htmlFor={id}>
      <select id={id} className={cx('select', error && 'invalid')} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function DateField({ label, hint, error, required, value, onChange, min, max }: BaseProps & { value: string; onChange: (v: string) => void; min?: string; max?: string }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={id}>
      <input id={id} type="date" className={cx('input', error && 'invalid')} value={value} onChange={(e) => onChange(e.target.value)} min={min} max={max} />
    </Field>
  );
}

export function TimeField({ label, hint, error, required, value, onChange }: BaseProps & { value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={id}>
      <input id={id} type="time" className={cx('input', error && 'invalid')} value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} className={cx('switch', checked && 'on')} onClick={() => onChange(!checked)} />;
}

export function SwitchRow({ title, description, checked, onChange }: { title: string; description?: ReactNode; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="switch-row">
      <div className="grow">
        <div className="bold" style={{ fontSize: 14.5 }}>
          {title}
        </div>
        {description && <div className="small subtle">{description}</div>}
      </div>
      <Switch checked={checked} onChange={onChange} label={title} />
    </div>
  );
}

export function CheckRow({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="check-row">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{children}</span>
    </label>
  );
}

export function FormSection({ children }: { children: ReactNode }) {
  return <div className="form-section">{children}</div>;
}
