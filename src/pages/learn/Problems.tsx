import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartPulse, Wrench } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Banner, EmptyState, List, ListItem, SearchBox } from '../../components/ui';
import { HEALTH_DISCLAIMER, HEALTH_ISSUES, PROBLEMS } from '../../content/problems';

export default function Problems({ kind }: { kind: 'masalah' | 'kesehatan' }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const source = kind === 'masalah' ? PROBLEMS : HEALTH_ISSUES;
  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return source;
    return source.filter((p) => `${p.title} ${p.symptoms.join(' ')} ${p.causes.join(' ')}`.toLowerCase().includes(n));
  }, [q, source]);
  const Icon = kind === 'masalah' ? Wrench : HeartPulse;

  return (
    <div className="stack">
      <PageHeader
        title={kind === 'masalah' ? 'Masalah & solusi' : 'Informasi kesehatan ikan'}
        subtitle={kind === 'masalah' ? 'Panduan cepat saat terjadi masalah di kolam' : 'Gejala umum dan langkah awal yang aman'}
        back="/belajar"
      />
      <Banner tone="warning">{HEALTH_DISCLAIMER}</Banner>
      <SearchBox value={q} onChange={setQ} placeholder="Cari gejala atau masalah…" />
      {list.length === 0 ? (
        <EmptyState icon={<Icon size={26} />} title="Tidak ditemukan" message="Coba kata kunci lain." />
      ) : (
        <List>
          {list.map((p) => (
            <ListItem key={p.id} icon={<Icon size={18} />} tone={kind === 'masalah' ? 'warning' : 'danger'} title={p.title} subtitle={p.symptoms.slice(0, 2).join(' · ')} onClick={() => navigate(`/belajar/${kind}/${p.id}`)} />
          ))}
        </List>
      )}
    </div>
  );
}
