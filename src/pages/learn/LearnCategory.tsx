import { useNavigate, useParams } from 'react-router-dom';
import { BookOpen, CheckCircle2, Circle } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { EmptyState, List, ListItem } from '../../components/ui';
import { CategoryArt } from '../../components/CategoryArt';
import { articlesIn, categoryById, readMinutes } from '../../content';
import { useLearning } from '../../hooks/data';

export default function LearnCategory() {
  const { categoryId = '' } = useParams();
  const navigate = useNavigate();
  const learning = useLearning();
  const cat = categoryById(categoryId);
  if (!cat)
    return (
      <div className="stack">
        <PageHeader title="Kategori" back="/belajar" />
        <EmptyState icon={<BookOpen size={26} />} title="Kategori tidak ditemukan" />
      </div>
    );
  const list = articlesIn(cat.id);
  return (
    <div className="stack">
      <PageHeader title={cat.title} subtitle={`Kategori ${cat.letter} · ${list.length} materi`} back="/belajar" />
      <CategoryArt art={cat.art} />
      <p className="small subtle" style={{ margin: 0 }}>
        {cat.description}
      </p>
      <List>
        {list.map((a, i) => {
          const read = !!learning?.get(a.id)?.readAt;
          return (
            <ListItem
              key={a.id}
              icon={read ? <CheckCircle2 size={18} /> : <Circle size={18} />}
              tone={read ? undefined : 'neutral'}
              title={`${i + 1}. ${a.title}`}
              subtitle={`${readMinutes(a)} menit baca${read ? ' · sudah dibaca' : ''}`}
              onClick={() => navigate(`/belajar/artikel/${a.id}`)}
            />
          );
        })}
      </List>
    </div>
  );
}
