import { useMemo, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Card, Chips, SearchBox, Section, Segmented } from '../../components/ui';
import { GLOSSARY, TIPS, TIP_KINDS, type TipKind } from '../../content/tips';

export default function TipsPage() {
  const [tab, setTab] = useState<'tips' | 'istilah'>('tips');
  const [kind, setKind] = useState<TipKind | 'all'>('all');
  const [q, setQ] = useState('');
  const tips = useMemo(() => TIPS.filter((t) => kind === 'all' || t.kind === kind), [kind]);
  const glossary = useMemo(() => {
    const n = q.trim().toLowerCase();
    return GLOSSARY.filter((g) => !n || `${g.term} ${g.meaning}`.toLowerCase().includes(n)).sort((a, b) => a.term.localeCompare(b.term, 'id'));
  }, [q]);
  const kindLabel = (k: TipKind) => TIP_KINDS.find((x) => x.value === k)?.label ?? k;

  return (
    <div className="stack">
      <PageHeader title="Tips, fakta & istilah" back="/belajar" />
      <Segmented
        options={[
          { value: 'tips', label: 'Tips & fakta' },
          { value: 'istilah', label: 'Istilah' },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'tips' ? (
        <>
          <Chips options={[{ value: 'all' as const, label: 'Semua' }, ...TIP_KINDS]} value={kind} onChange={setKind} />
          {tips.map((t, i) => (
            <Card key={i}>
              <div className="row" style={{ alignItems: 'flex-start' }}>
                <Lightbulb size={18} className="text-warning" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div className="tiny subtle bold">{kindLabel(t.kind).toUpperCase()}</div>
                  <div className="mt-1" style={{ lineHeight: 1.55 }}>
                    {t.text}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </>
      ) : (
        <>
          <SearchBox value={q} onChange={setQ} placeholder="Cari istilah…" />
          <Section title={`${glossary.length} istilah`}>
            <div className="stack">
              {glossary.map((g) => (
                <Card key={g.term}>
                  <div className="title">{g.term}</div>
                  <div className="small subtle mt-1" style={{ lineHeight: 1.55 }}>
                    {g.meaning}
                  </div>
                </Card>
              ))}
            </div>
          </Section>
        </>
      )}
    </div>
  );
}
