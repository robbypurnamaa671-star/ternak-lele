import { Brush, CalendarCheck, Droplets, Eye, Filter, Repeat, Scale, ShoppingCart, Sparkles, Waves, Wheat } from 'lucide-react';
import type { ActivityType } from '../models/types';

const MAP: Record<ActivityType, typeof Wheat> = {
  pakan: Wheat,
  cek_air: Droplets,
  cek_ikan: Eye,
  sampling: Scale,
  bersih_kolam: Brush,
  ganti_air: Repeat,
  sortir: Filter,
  beli_pakan: ShoppingCart,
  persiapan_panen: CalendarCheck,
  panen: Waves,
  lainnya: Sparkles,
};

export function ActivityIcon({ type, size = 18 }: { type: ActivityType; size?: number }) {
  const I = MAP[type] ?? Sparkles;
  return <I size={size} />;
}

export function activityTone(type: ActivityType): 'water' | undefined {
  return type === 'cek_air' || type === 'ganti_air' ? 'water' : undefined;
}
