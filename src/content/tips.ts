/** Tips, fakta, dan istilah ringan — semuanya tersedia offline. */

export type TipKind = 'tips' | 'kesalahan' | 'hemat_pakan' | 'kolam' | 'efisiensi' | 'fakta' | 'ide_usaha' | 'inspirasi';

export interface TipItem {
  kind: TipKind;
  text: string;
}

export const TIP_KINDS: { value: TipKind; label: string }[] = [
  { value: 'tips', label: 'Tips budidaya' },
  { value: 'kesalahan', label: 'Kesalahan pemula' },
  { value: 'hemat_pakan', label: 'Hemat pakan' },
  { value: 'kolam', label: 'Kelola kolam' },
  { value: 'efisiensi', label: 'Efisiensi' },
  { value: 'fakta', label: 'Fakta lele' },
  { value: 'ide_usaha', label: 'Ide usaha' },
  { value: 'inspirasi', label: 'Inspirasi' },
];

export const TIPS: TipItem[] = [
  { kind: 'tips', text: 'Amati ikan selama 5–10 menit setiap memberi pakan. Perubahan nafsu makan sering menjadi tanda pertama masalah.' },
  { kind: 'tips', text: 'Lakukan sampling setiap 1–2 minggu agar takaran pakan mengikuti pertumbuhan ikan.' },
  { kind: 'tips', text: 'Ukur suhu air pada pagi dan siang hari untuk mengetahui seberapa besar perubahan harian di kolam Anda.' },
  { kind: 'tips', text: 'Puasakan ikan beberapa jam sebelum sortir, panen, atau pengangkutan agar ikan lebih tahan stres.' },
  { kind: 'tips', text: 'Lakukan aklimatisasi benih minimal 15–30 menit sebelum ditebar.' },
  { kind: 'tips', text: 'Pasang jaring penutup kolam untuk mencegah burung, ular, dan biawak.' },
  { kind: 'tips', text: 'Catat semua kejadian penting di Jurnal: hujan deras, listrik padam, ganti pakan. Catatan ini sangat berguna saat mengevaluasi siklus.' },
  { kind: 'kesalahan', text: 'Menebar benih terlalu padat karena ingin hasil besar, padahal kemampuan mengelola air belum memadai.' },
  { kind: 'kesalahan', text: 'Memberi pakan sebanyak-banyaknya dengan harapan ikan cepat besar. Sisa pakan justru merusak air.' },
  { kind: 'kesalahan', text: 'Tidak mencatat biaya kecil seperti listrik dan transportasi sehingga keuntungan tampak lebih besar dari kenyataan.' },
  { kind: 'kesalahan', text: 'Mencari pembeli setelah ikan siap panen, sehingga ikan terlambat dijual dan biaya pakan terus bertambah.' },
  { kind: 'kesalahan', text: 'Mencampur benih berbagai ukuran dalam satu kolam sehingga kanibalisme meningkat.' },
  { kind: 'kesalahan', text: 'Langsung memakai kolam beton baru tanpa dibilas dan diperiksa pH-nya.' },
  { kind: 'kesalahan', text: 'Memberi obat atau antibiotik tanpa anjuran ahli begitu melihat ikan sakit.' },
  { kind: 'hemat_pakan', text: 'Tebar pakan sedikit demi sedikit dan berhenti saat ikan mulai tidak menyambar.' },
  { kind: 'hemat_pakan', text: 'Bandingkan merek pakan berdasarkan FCR di kolam Anda, bukan hanya harga per karung.' },
  { kind: 'hemat_pakan', text: 'Simpan pakan di wadah tertutup dan kering. Pakan yang lembap cepat rusak dan terbuang.' },
  { kind: 'hemat_pakan', text: 'Kurangi pakan saat cuaca dingin atau hujan panjang karena nafsu makan ikan turun.' },
  { kind: 'hemat_pakan', text: 'Sortir rutin agar ikan kecil tetap kebagian pakan dan pertumbuhan lebih merata.' },
  { kind: 'kolam', text: 'Buat dasar kolam sedikit miring ke arah saluran pembuangan agar kotoran mudah dibuang.' },
  { kind: 'kolam', text: 'Peneduh sebagian membantu menjaga suhu air tetap stabil pada siang hari.' },
  { kind: 'kolam', text: 'Gunakan alat terpisah untuk setiap kolam atau bersihkan sebelum dipakai di kolam lain.' },
  { kind: 'kolam', text: 'Keringkan dan bersihkan kolam di antara dua siklus budidaya.' },
  { kind: 'efisiensi', text: 'Tebar bergiliran di beberapa kolam agar panen dan pemasukan datang lebih rutin.' },
  { kind: 'efisiensi', text: 'Buat pengingat harian untuk pakan dan cek air agar rutinitas tidak terlewat.' },
  { kind: 'efisiensi', text: 'Manfaatkan air buangan kolam untuk menyiram tanaman di sekitar rumah.' },
  { kind: 'efisiensi', text: 'Evaluasi setiap siklus: SR, FCR, biaya per kg, dan harga jual. Perbaiki satu hal setiap siklus.' },
  { kind: 'fakta', text: 'Lele memiliki organ pernapasan tambahan sehingga dapat mengambil udara langsung dari permukaan air.' },
  { kind: 'fakta', text: 'Lele memiliki empat pasang sungut (kumis) yang berfungsi sebagai alat peraba untuk mencari makan.' },
  { kind: 'fakta', text: 'Lele lebih aktif pada malam hari (nokturnal).' },
  { kind: 'fakta', text: 'Lele sangkuriang adalah hasil perbaikan genetik lele dumbo yang dirilis BBPBAT Sukabumi pada 2004.' },
  { kind: 'fakta', text: 'Sirip dada lele memiliki patil, duri tajam yang bisa melukai tangan bila tidak hati-hati.' },
  { kind: 'fakta', text: 'Ukuran lele konsumsi sering disebut dalam "ekor per kg". 8 ekor/kg berarti rata-rata sekitar 125 g per ekor.' },
  { kind: 'ide_usaha', text: 'Olahan lele seperti abon, keripik kulit, kerupuk, dan nugget dapat menambah nilai jual.' },
  { kind: 'ide_usaha', text: 'Usaha pendederan (membesarkan benih kecil menjadi benih tebar) bisa menjadi segmen tersendiri.' },
  { kind: 'ide_usaha', text: 'Budidaya maggot (larva BSF) sebagai pakan tambahan dapat dipadukan dengan pengolahan sampah organik.' },
  { kind: 'ide_usaha', text: 'Kemitraan dengan warung pecel lele memberi pasar rutin untuk panen bertahap.' },
  { kind: 'ide_usaha', text: 'Air kolam lele dapat dipadukan dengan tanaman sayur dalam sistem akuaponik sederhana.' },
  { kind: 'inspirasi', text: 'Mulai kecil, catat semuanya, dan perbaiki sedikit demi sedikit. Peternak yang konsisten mencatat lebih cepat menemukan kunci keberhasilannya.' },
  { kind: 'inspirasi', text: 'Kegagalan satu siklus adalah data berharga untuk siklus berikutnya, asalkan dicatat dan dievaluasi.' },
  { kind: 'inspirasi', text: 'Bergabung dengan kelompok pembudidaya ikan di daerah Anda membuka akses ke ilmu, benih, dan pasar.' },
  { kind: 'inspirasi', text: 'Penyuluh perikanan di dinas setempat adalah sumber ilmu gratis. Jangan ragu bertanya.' },
];

export interface GlossaryItem {
  term: string;
  meaning: string;
}

export const GLOSSARY: GlossaryItem[] = [
  { term: 'Aklimatisasi', meaning: 'Proses menyesuaikan ikan dengan suhu dan kondisi air yang baru secara bertahap sebelum ditebar.' },
  { term: 'Aerasi', meaning: 'Penambahan udara ke dalam air (misalnya dengan blower dan batu aerasi) untuk menambah oksigen terlarut.' },
  { term: 'Amonia (NH₃/TAN)', meaning: 'Senyawa nitrogen dari kotoran ikan dan sisa pakan yang beracun bagi ikan bila kadarnya tinggi. TAN = total amonia nitrogen.' },
  { term: 'Biomassa', meaning: 'Total berat seluruh ikan di kolam. Biomassa = jumlah ikan × berat rata-rata.' },
  { term: 'Bioflok', meaning: 'Sistem budidaya yang memanfaatkan gumpalan mikroorganisme (flok) untuk mengolah limbah, dengan aerasi terus-menerus.' },
  { term: 'DOC (Day of Culture)', meaning: 'Hari pemeliharaan, dihitung sejak benih ditebar.' },
  { term: 'DO (Dissolved Oxygen)', meaning: 'Oksigen terlarut di dalam air, biasanya dalam mg/L.' },
  { term: 'Ekor per kg', meaning: 'Cara menyebut ukuran ikan: jumlah ekor dalam 1 kg. Makin kecil angkanya, makin besar ikannya.' },
  { term: 'FCR (Feed Conversion Ratio)', meaning: 'Rasio konversi pakan: kg pakan yang dibutuhkan untuk menghasilkan 1 kg pertambahan berat ikan.' },
  { term: 'Feeding rate', meaning: 'Persentase pakan per hari terhadap biomassa ikan.' },
  { term: 'Harga impas', meaning: 'Harga jual per kg yang membuat pendapatan sama dengan biaya (tidak untung, tidak rugi).' },
  { term: 'Kanibalisme', meaning: 'Perilaku ikan memangsa sesamanya, sering terjadi saat ukuran tidak seragam.' },
  { term: 'Kepadatan tebar', meaning: 'Jumlah ikan per satuan volume (ekor/m³) atau luas (ekor/m²) kolam.' },
  { term: 'Nitrit', meaning: 'Hasil peruraian amonia oleh bakteri yang dapat mengganggu pengangkutan oksigen dalam darah ikan.' },
  { term: 'Panen bertahap/parsial', meaning: 'Memanen sebagian ikan (biasanya yang sudah besar) dan melanjutkan pemeliharaan sisanya.' },
  { term: 'Pendederan', meaning: 'Tahap membesarkan benih kecil menjadi benih berukuran siap tebar.' },
  { term: 'pH', meaning: 'Ukuran tingkat keasaman air dengan skala 0–14; 7 adalah netral.' },
  { term: 'Pemberokan', meaning: 'Memindahkan ikan ke air bersih sebelum dijual, antara lain untuk mengurangi bau lumpur.' },
  { term: 'Probiotik', meaning: 'Produk berisi mikroorganisme yang dimaksudkan membantu keseimbangan bakteri di kolam atau pencernaan ikan.' },
  { term: 'Sampling', meaning: 'Menimbang sebagian ikan untuk memperkirakan berat rata-rata seluruh populasi.' },
  { term: 'Sortir', meaning: 'Memisahkan ikan menurut ukuran.' },
  { term: 'SR (Survival Rate)', meaning: 'Tingkat kelangsungan hidup: persentase ikan yang hidup dibanding jumlah tebar awal.' },
  { term: 'SNI', meaning: 'Standar Nasional Indonesia. Untuk lele dumbo diatur dalam SNI 6484 (beberapa bagian).' },
];

export function tipOfDay(dayIdx: number): TipItem {
  return TIPS[((dayIdx % TIPS.length) + TIPS.length) % TIPS.length];
}
