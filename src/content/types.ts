/**
 * Struktur konten edukasi (EducationalCategory & EducationalArticle).
 * Konten disimpan statis di dalam aplikasi agar tersedia sepenuhnya offline.
 *
 * Isi artikel ditulis dengan markup sederhana:
 *   "## Judul bagian"  → subjudul
 *   "- teks"           → poin
 *   "1. teks"          → langkah bernomor
 *   baris lain         → paragraf (dipisah baris kosong)
 */

export type ArtKey = 'intro' | 'prep' | 'pond' | 'seed' | 'feed' | 'water' | 'growth' | 'harvest' | 'business' | 'health';

export interface EducationalCategory {
  id: string;
  letter: string;
  title: string;
  description: string;
  art: ArtKey;
}

export interface EducationalArticle {
  id: string;
  categoryId: string;
  title: string;
  summary: string;
  body: string;
  tips: string[];
  /** Catatan sumber/keterbatasan bila relevan. */
  note?: string;
}

export interface ProblemGuide {
  id: string;
  title: string;
  symptoms: string[];
  causes: string[];
  checks: string[];
  firstSteps: string[];
  prevention: string[];
  whenExpert: string[];
}
