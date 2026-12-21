import { db } from '../db/db';
import type { CalculatorHistory } from '../models/types';
import { uid } from '../utils/id';

const MAX_HISTORY = 200;

export async function saveCalculation(entry: Omit<CalculatorHistory, 'id' | 'createdAt'>): Promise<void> {
  await db.calcHistory.add({ ...entry, id: uid('calc_'), createdAt: Date.now() });
  const count = await db.calcHistory.count();
  if (count > MAX_HISTORY) {
    const old = (await db.calcHistory.orderBy('createdAt').limit(count - MAX_HISTORY).primaryKeys()) as string[];
    await db.calcHistory.bulkDelete(old);
  }
}

export async function deleteCalculation(id: string) {
  await db.calcHistory.delete(id);
}

export async function clearCalculations(calcId?: string) {
  if (calcId) await db.calcHistory.where('calcId').equals(calcId).delete();
  else await db.calcHistory.clear();
}
