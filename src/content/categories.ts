import type { EducationalCategory } from './types';

export const CATEGORIES: EducationalCategory[] = [
  { id: 'pengenalan', letter: 'A', title: 'Pengenalan Budidaya Lele', description: 'Mengenal ikan lele, jenisnya, potensi, dan risiko usaha.', art: 'intro' },
  { id: 'persiapan', letter: 'B', title: 'Persiapan Budidaya', description: 'Lokasi, kolam, air, peralatan, dan sumber benih.', art: 'prep' },
  { id: 'kolam', letter: 'C', title: 'Jenis Kolam Lele', description: 'Terpal, beton, tanah, bioflok, dan drum: kelebihan dan kekurangannya.', art: 'pond' },
  { id: 'benih', letter: 'D', title: 'Pemilihan & Penebaran Benih', description: 'Benih sehat, transportasi, aklimatisasi, dan kepadatan tebar.', art: 'seed' },
  { id: 'pakan', letter: 'E', title: 'Pakan & Pemberian Pakan', description: 'Jenis pakan, protein, takaran, FCR, dan efisiensi biaya.', art: 'feed' },
  { id: 'air', letter: 'F', title: 'Pengelolaan Kualitas Air', description: 'Suhu, pH, oksigen, amonia, warna air, dan penggantian air.', art: 'water' },
  { id: 'perawatan', letter: 'G', title: 'Perawatan & Pertumbuhan', description: 'Sampling, sortir, kanibalisme, dan kebersihan kolam.', art: 'growth' },
  { id: 'panen', letter: 'H', title: 'Panen & Pascapanen', description: 'Waktu, teknik, penanganan, dan transportasi hasil panen.', art: 'harvest' },
  { id: 'usaha', letter: 'I', title: 'Pengembangan Usaha', description: 'Modal, biaya produksi, harga jual, pemasaran, dan risiko.', art: 'business' },
];

export function categoryById(id: string) {
  return CATEGORIES.find((c) => c.id === id);
}
