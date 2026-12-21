import { useParams } from 'react-router-dom';
import { AlertTriangle, ClipboardCheck, Eye, HelpCircle, PhoneCall, ShieldCheck, Wrench, type LucideIcon } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Banner, Card, EmptyState } from '../../components/ui';
import { HEALTH_DISCLAIMER, HEALTH_ISSUES, PROBLEMS } from '../../content/problems';

function Block({ icon: Icon, title, items, tone }: { icon: LucideIcon; title: string; items: string[]; tone?: string }) {
  if (!items.length) return null;
  return (
    <Card>
      <div className="row">
        <Icon size={18} className={tone} />
        <span className="title">{title}</span>
      </div>
      <ul className="mt-2" style={{ margin: '8px 0 0', paddingLeft: 20, lineHeight: 1.6 }}>
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ul>
    </Card>
  );
}

export default function ProblemDetail() {
  const { kind = 'masalah', problemId = '' } = useParams();
  const source = kind === 'kesehatan' ? HEALTH_ISSUES : PROBLEMS;
  const p = source.find((x) => x.id === problemId);
  const back = `/belajar/${kind === 'kesehatan' ? 'kesehatan' : 'masalah'}`;
  if (!p)
    return (
      <div className="stack">
        <PageHeader title="Panduan" back={back} />
        <EmptyState icon={<HelpCircle size={26} />} title="Panduan tidak ditemukan" />
      </div>
    );
  return (
    <div className="stack">
      <PageHeader title={p.title} subtitle={kind === 'kesehatan' ? 'Informasi kesehatan ikan' : 'Masalah & solusi'} back={back} />
      <Block icon={Eye} title="Gejala yang terlihat" items={p.symptoms} tone="text-warning" />
      <Block icon={HelpCircle} title="Kemungkinan penyebab" items={p.causes} tone="text-water" />
      <Block icon={ClipboardCheck} title="Yang perlu diperiksa" items={p.checks} tone="text-primary" />
      <Block icon={Wrench} title="Langkah awal yang aman" items={p.firstSteps} tone="text-primary" />
      <Block icon={ShieldCheck} title="Cara mencegah" items={p.prevention} tone="text-primary" />
      <Block icon={PhoneCall} title="Kapan menghubungi ahli" items={p.whenExpert} tone="text-danger" />
      <Banner tone="warning" icon={<AlertTriangle size={18} />}>
        {HEALTH_DISCLAIMER}
      </Banner>
    </div>
  );
}
