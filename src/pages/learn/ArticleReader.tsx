import { Fragment, useEffect, useMemo, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Bookmark, BookmarkCheck, BookOpen, CheckCircle2, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Button, EmptyState, IconButton } from '../../components/ui';
import { CategoryArt } from '../../components/CategoryArt';
import { articleById, articlesIn, categoryById, parseBody, readMinutes } from '../../content';
import { useFavorites, useLearning } from '../../hooks/data';
import { markOpened, setRead, toggleFavorite } from '../../services/learning';
import { toast, toastError } from '../../utils/toast';

/** Menampilkan **tebal** di dalam teks biasa. */
export function Inline({ text }: { text: string }): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => (p.startsWith('**') && p.endsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : <Fragment key={i}>{p}</Fragment>));
}

export default function ArticleReader() {
  const { articleId = '' } = useParams();
  const navigate = useNavigate();
  const article = articleById(articleId);
  const favorites = useFavorites();
  const learning = useLearning();
  const blocks = useMemo(() => (article ? parseBody(article.body) : []), [article]);

  useEffect(() => {
    if (article) markOpened(article.id).catch(() => undefined);
    window.scrollTo(0, 0);
  }, [article]);

  if (!article)
    return (
      <div className="stack">
        <PageHeader title="Materi" back="/belajar" />
        <EmptyState icon={<BookOpen size={26} />} title="Materi tidak ditemukan" />
      </div>
    );

  const cat = categoryById(article.categoryId);
  const siblings = articlesIn(article.categoryId);
  const idx = siblings.findIndex((a) => a.id === article.id);
  const prev = siblings[idx - 1];
  const next = siblings[idx + 1];
  const isFav = !!favorites?.has(article.id);
  const isRead = !!learning?.get(article.id)?.readAt;

  const fav = async () => {
    try {
      const now = await toggleFavorite(article.id);
      toast(now ? 'Materi disimpan' : 'Dihapus dari tersimpan', undefined, 'info');
    } catch (e) {
      toastError(e);
    }
  };
  const read = async () => {
    try {
      await setRead(article.id, !isRead);
      if (!isRead) toast('Ditandai sudah dibaca');
    } catch (e) {
      toastError(e);
    }
  };

  return (
    <div className="stack">
      <PageHeader
        title={cat?.title ?? 'Materi'}
        back={`/belajar/kategori/${article.categoryId}`}
        actions={
          <IconButton label={isFav ? 'Hapus dari tersimpan' : 'Simpan materi'} onClick={fav}>
            {isFav ? <BookmarkCheck size={22} className="text-primary" /> : <Bookmark size={22} />}
          </IconButton>
        }
      />
      {cat && <CategoryArt art={cat.art} />}
      <article className="article">
        <div className="tiny subtle bold">
          KATEGORI {cat?.letter} · {readMinutes(article)} MENIT BACA
        </div>
        <h1 className="title-xl" style={{ margin: '4px 0 12px' }}>
          {article.title}
        </h1>
        <div className="summary">
          <strong>Ringkasan: </strong>
          {article.summary}
        </div>
        {blocks.map((b, i) => {
          if (b.type === 'h') return <h2 key={i}>{b.text}</h2>;
          if (b.type === 'p')
            return (
              <p key={i}>
                <Inline text={b.text} />
              </p>
            );
          const items = b.items.map((it, j) => (
            <li key={j}>
              <Inline text={it} />
            </li>
          ));
          return b.type === 'ul' ? <ul key={i}>{items}</ul> : <ol key={i}>{items}</ol>;
        })}
        {article.tips.length > 0 && (
          <div className="tips">
            <h3>Tips praktis</h3>
            <ul style={{ marginBottom: 0 }}>
              {article.tips.map((t, i) => (
                <li key={i}>
                  <Inline text={t} />
                </li>
              ))}
            </ul>
          </div>
        )}
        {article.note && (
          <div className="row small subtle mt-3" style={{ alignItems: 'flex-start' }}>
            <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{article.note}</span>
          </div>
        )}
      </article>

      <Button variant={isRead ? 'secondary' : 'primary'} block icon={<CheckCircle2 size={18} />} onClick={read}>
        {isRead ? 'Sudah dibaca (batalkan)' : 'Tandai sudah dibaca'}
      </Button>
      <div className="row">
        <Button variant="ghost" className="grow" disabled={!prev} icon={<ChevronLeft size={18} />} onClick={() => prev && navigate(`/belajar/artikel/${prev.id}`, { replace: true })}>
          Sebelumnya
        </Button>
        <Button variant="ghost" className="grow" disabled={!next} onClick={() => next && navigate(`/belajar/artikel/${next.id}`, { replace: true })}>
          Berikutnya <ChevronRight size={18} />
        </Button>
      </div>
    </div>
  );
}
