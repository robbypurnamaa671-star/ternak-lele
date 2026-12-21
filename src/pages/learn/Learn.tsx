import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, CheckCircle2, HeartPulse, Lightbulb, Wrench } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Card, EmptyState, List, ListItem, ProgressBar, SearchBox, Section } from '../../components/ui';
import { CategoryArt } from '../../components/CategoryArt';
import { ARTICLES, CATEGORIES, articleById, articlesIn, categoryById, searchArticles } from '../../content';
import { useFavorites, useLearning } from '../../hooks/data';

export default function Learn() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const learning = useLearning();
  const favorites = useFavorites();
  const results = useMemo(() => searchArticles(q), [q]);

  const readCount = learning ? [...learning.values()].filter((l) => l.readAt).length : 0;
  const lastOpened = useMemo(() => {
    if (!learning) return undefined;
    const sorted = [...learning.values()].filter((l) => !l.readAt).sort((a, b) => b.lastOpenedAt - a.lastOpenedAt);
    return sorted.length ? articleById(sorted[0].articleId) : undefined;
  }, [learning]);
  const favList = useMemo(() => (favorites ? ARTICLES.filter((a) => favorites.has(a.id)) : []), [favorites]);

  const open = (id: string) => navigate(`/belajar/artikel/${id}`);

  return (
    <div className="stack">
      <PageHeader title="Belajar" subtitle="Panduan budidaya lele dari dasar" back={false} />
      <SearchBox value={q} onChange={setQ} placeholder="Cari materi, misalnya: amonia, FCR…" />

      {q.trim() ? (
        <Section title={`Hasil pencarian (${results.length})`}>
          {results.length === 0 ? (
            <EmptyState icon={<Lightbulb size={26} />} title="Materi tidak ditemukan" message="Coba kata kunci lain atau lihat daftar kategori." />
          ) : (
            <List>
              {results.slice(0, 40).map((a) => (
                <ListItem
                  key={a.id}
                  title={a.title}
                  subtitle={categoryById(a.categoryId)?.title}
                  right={learning?.get(a.id)?.readAt ? <CheckCircle2 size={18} className="text-primary" /> : undefined}
                  onClick={() => open(a.id)}
                />
              ))}
            </List>
          )}
        </Section>
      ) : (
        <>
          <Card>
            <div className="row-between">
              <span className="title">Progres belajar</span>
              <span className="small subtle num">
                {readCount}/{ARTICLES.length} materi
              </span>
            </div>
            <div className="mt-2">
              <ProgressBar value={(readCount / ARTICLES.length) * 100} />
            </div>
            {lastOpened && (
              <button type="button" className="btn btn-soft sm block mt-3" onClick={() => open(lastOpened.id)}>
                Lanjutkan: {lastOpened.title}
              </button>
            )}
          </Card>

          <div className="grid-3">
            <Card tight onClick={() => navigate('/belajar/masalah')}>
              <Wrench size={20} className="text-warning" />
              <div className="small bold mt-1">Masalah & solusi</div>
            </Card>
            <Card tight onClick={() => navigate('/belajar/kesehatan')}>
              <HeartPulse size={20} className="text-danger" />
              <div className="small bold mt-1">Kesehatan ikan</div>
            </Card>
            <Card tight onClick={() => navigate('/belajar/tips')}>
              <Lightbulb size={20} className="text-water" />
              <div className="small bold mt-1">Tips & istilah</div>
            </Card>
          </div>

          <Section title="Kategori materi">
            <div className="stack">
              {CATEGORIES.map((c) => {
                const list = articlesIn(c.id);
                const done = list.filter((a) => learning?.get(a.id)?.readAt).length;
                return (
                  <Card key={c.id} onClick={() => navigate(`/belajar/kategori/${c.id}`)}>
                    <div className="row" style={{ alignItems: 'stretch' }}>
                      <div style={{ width: 96, flexShrink: 0 }}>
                        <CategoryArt art={c.art} height={72} />
                      </div>
                      <div className="grow">
                        <div className="tiny subtle bold">KATEGORI {c.letter}</div>
                        <div className="title">{c.title}</div>
                        <div className="small subtle clamp-2">{c.description}</div>
                        <div className="tiny subtle mt-1">
                          {done}/{list.length} materi selesai
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </Section>

          <Section title="Materi tersimpan">
            {favList.length === 0 ? (
              <Card flat>
                <div className="row small subtle">
                  <Bookmark size={18} /> Tekan ikon penanda pada artikel untuk menyimpannya di sini.
                </div>
              </Card>
            ) : (
              <List>
                {favList.map((a) => (
                  <ListItem key={a.id} icon={<Bookmark size={18} />} title={a.title} subtitle={categoryById(a.categoryId)?.title} onClick={() => open(a.id)} />
                ))}
              </List>
            )}
          </Section>
        </>
      )}
    </div>
  );
}
