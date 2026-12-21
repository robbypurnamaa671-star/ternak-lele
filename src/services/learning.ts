import { db } from '../db/db';

export async function markOpened(articleId: string) {
  const old = await db.learning.get(articleId);
  await db.learning.put({ articleId, readAt: old?.readAt, lastOpenedAt: Date.now() });
}

export async function setRead(articleId: string, read: boolean) {
  const old = await db.learning.get(articleId);
  await db.learning.put({ articleId, lastOpenedAt: old?.lastOpenedAt ?? Date.now(), readAt: read ? Date.now() : undefined });
}

export async function toggleFavorite(articleId: string): Promise<boolean> {
  const exists = await db.favorites.get(articleId);
  if (exists) {
    await db.favorites.delete(articleId);
    return false;
  }
  await db.favorites.put({ articleId, createdAt: Date.now() });
  return true;
}
