import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { IconButton } from './ui';

export function PageHeader({ title, subtitle, back = true, actions }: { title: ReactNode; subtitle?: ReactNode; back?: boolean | string; actions?: ReactNode }) {
  const navigate = useNavigate();
  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (typeof back === 'string' && idx === 0) navigate(back, { replace: true });
    else if (idx > 0) navigate(-1);
    else navigate('/', { replace: true });
  };
  return (
    <header className="page-header">
      {back && (
        <IconButton label="Kembali" onClick={goBack} style={{ marginLeft: -8 }}>
          <ArrowLeft size={22} />
        </IconButton>
      )}
      <div className="titles">
        <h1 className="truncate">{title}</h1>
        {subtitle && <p className="truncate">{subtitle}</p>}
      </div>
      {actions}
    </header>
  );
}
