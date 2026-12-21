import { ARTICLES_A } from './articles/a-pengenalan';
import { ARTICLES_B } from './articles/b-persiapan';
import { ARTICLES_C } from './articles/c-kolam';
import { ARTICLES_D } from './articles/d-benih';
import { ARTICLES_E } from './articles/e-pakan';
import { ARTICLES_F } from './articles/f-air';
import { ARTICLES_G } from './articles/g-perawatan';
import { ARTICLES_H } from './articles/h-panen';
import { ARTICLES_I } from './articles/i-usaha';
import type { EducationalArticle } from './types';

export { CATEGORIES, categoryById } from './categories';

export const ARTICLES: EducationalArticle[] = [...ARTICLES_A, ...ARTICLES_B, ...ARTICLES_C, ...ARTICLES_D, ...ARTICLES_E, ...ARTICLES_F, ...ARTICLES_G, ...ARTICLES_H, ...ARTICLES_I];

export function articleById(id: string) {
  return ARTICLES.find((a) => a.id === id);
}

export function articlesIn(categoryId: string) {
  return ARTICLES.filter((a) => a.categoryId === categoryId);
}

/** Perkiraan lama baca (±200 kata per menit). */
export function readMinutes(a: EducationalArticle): number {
  const words = (a.body + ' ' + a.tips.join(' ')).split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

function norm(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function searchArticles(q: string): EducationalArticle[] {
  const terms = norm(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return ARTICLES.map((a) => {
    const title = norm(a.title);
    const hay = norm(`${a.title} ${a.summary} ${a.body} ${a.tips.join(' ')}`);
    if (!terms.every((t) => hay.includes(t))) return null;
    const score = terms.reduce((s, t) => s + (title.includes(t) ? 3 : 0) + (norm(a.summary).includes(t) ? 1 : 0), 0);
    return { a, score };
  })
    .filter((x): x is { a: EducationalArticle; score: number } => !!x)
    .sort((x, y) => y.score - x.score)
    .map((x) => x.a);
}

export type Block = { type: 'h'; text: string } | { type: 'p'; text: string } | { type: 'ul'; items: string[] } | { type: 'ol'; items: string[] };

/** Mengurai markup sederhana artikel menjadi blok-blok tampilan. */
export function parseBody(body: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ type: 'p', text: para.join(' ') });
    para = [];
  };
  for (const raw of body.split('\n')) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    if (line.startsWith('## ')) {
      flush();
      blocks.push({ type: 'h', text: line.slice(3) });
    } else if (line.startsWith('- ')) {
      flush();
      const last = blocks[blocks.length - 1];
      if (last?.type === 'ul') last.items.push(line.slice(2));
      else blocks.push({ type: 'ul', items: [line.slice(2)] });
    } else if (/^\d+\.\s/.test(line)) {
      flush();
      const text = line.replace(/^\d+\.\s/, '');
      const last = blocks[blocks.length - 1];
      if (last?.type === 'ol') last.items.push(text);
      else blocks.push({ type: 'ol', items: [text] });
    } else {
      para.push(line);
    }
  }
  flush();
  return blocks;
}
