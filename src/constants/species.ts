/** Jenis lele yang umum dibudidayakan di Indonesia (FishSpecies, konten statis). */
export interface FishSpecies {
  id: string;
  name: string;
  latin: string;
  summary: string;
}

export const SPECIES: FishSpecies[] = [
  {
    id: 'dumbo',
    name: 'Lele dumbo',
    latin: 'Clarias gariepinus (hibrida)',
    summary: 'Jenis lele paling populer sejak 1980-an. Tumbuh cepat dan tahan banting. Standar mutunya diatur dalam SNI 6484 untuk ikan lele dumbo.',
  },
  {
    id: 'sangkuriang',
    name: 'Lele sangkuriang',
    latin: 'Clarias gariepinus',
    summary: 'Hasil perbaikan genetik lele dumbo oleh BBPBAT Sukabumi (dirilis 2004). Dikenal efisien pakan dan banyak dipakai pembudidaya.',
  },
  {
    id: 'mutiara',
    name: 'Lele mutiara',
    latin: 'Clarias gariepinus',
    summary: 'Strain unggul hasil pemuliaan Balai Penelitian Pemuliaan Ikan (BPPI) Sukamandi, dirilis 2015, dengan keunggulan laju pertumbuhan.',
  },
  {
    id: 'masamo',
    name: 'Lele masamo',
    latin: 'Clarias sp.',
    summary: 'Strain hasil pengembangan swasta yang dikenal tumbuh cepat. Ketersediaan benih tergantung daerah.',
  },
  {
    id: 'lokal',
    name: 'Lele lokal',
    latin: 'Clarias batrachus',
    summary: 'Lele asli Indonesia. Pertumbuhannya lebih lambat dibanding lele dumbo, tetapi dagingnya disukai sebagian konsumen.',
  },
  { id: 'lainnya', name: 'Jenis lain / tidak tahu', latin: '', summary: 'Pilih ini bila jenis benih tidak diketahui pasti.' },
];

export function speciesName(id: string): string {
  return SPECIES.find((s) => s.id === id)?.name ?? 'Lele';
}
