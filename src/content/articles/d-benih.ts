import type { EducationalArticle } from '../types';

const c = 'benih';

export const ARTICLES_D: EducationalArticle[] = [
  {
    id: 'ciri-benih-sehat',
    categoryId: c,
    title: 'Ciri-ciri benih lele sehat',
    summary: 'Benih sehat bergerak lincah, responsif terhadap pakan, berukuran seragam, dan tubuhnya utuh tanpa luka.',
    body: `Periksa benih sebelum membeli atau sebelum menebar.

## Tanda benih sehat
- Gerakan lincah dan cepat menghindar saat air disentuh.
- Responsif terhadap pakan.
- Ukuran relatif seragam dalam satu kelompok.
- Tubuh utuh, tidak ada luka, bercak putih, atau borok.
- Sirip dan sungut lengkap.
- Warna tubuh normal dan cerah sesuai jenisnya, tidak pucat tidak wajar.
- Tidak banyak yang menggantung lemas di permukaan.

## Tanda yang perlu diwaspadai
- Banyak benih diam di dasar atau menggantung lemas.
- Perut kembung atau tubuh sangat kurus dengan kepala tampak besar.
- Ada benih mati dalam wadah penampungan penjual.
- Lendir berlebih atau bau tidak wajar.

## Uji sederhana
Ambil beberapa benih dengan serokan dan amati di wadah berisi air: benih sehat akan aktif berenang dan berusaha melawan arus saat air diputar perlahan.`,
    tips: ['Minta penjual menunjukkan benih dari beberapa bak, bukan hanya satu.', 'Hindari membeli benih yang baru saja diberi pakan sebelum diangkut.'],
  },
  {
    id: 'ukuran-benih',
    categoryId: c,
    title: 'Memilih ukuran benih',
    summary: 'Benih dijual menurut panjang (misalnya 5–7 cm). Benih lebih besar umumnya lebih tahan, tetapi lebih mahal.',
    body: `Ukuran benih memengaruhi harga, ketahanan, dan lama pemeliharaan.

## Ukuran yang umum di pasaran
Benih biasanya dijual menurut panjang tubuh, misalnya 3–5 cm, 5–7 cm, 7–9 cm, atau lebih. Penamaan dan harga berbeda di tiap daerah.

## Pertimbangan
- **Benih kecil**: harga per ekor lebih murah, tetapi lebih rentan dan butuh waktu pemeliharaan lebih lama.
- **Benih besar**: lebih tahan dan masa pembesaran lebih singkat, tetapi harga per ekor lebih mahal.
- RSNI3 6484.6 untuk pembesaran sistem bioflok menyebut panjang benih minimal 5 cm.

## Pentingnya keseragaman
Lebih penting dari ukuran itu sendiri adalah keseragaman. Benih dengan ukuran berbeda jauh dalam satu kolam memicu kanibalisme dan pertumbuhan yang tidak merata.

## Catat di aplikasi
Isi ukuran dan (bila bisa) berat rata-rata benih saat membuat siklus. Berat awal dipakai untuk menghitung FCR dan pertumbuhan.`,
    tips: ['Timbang 50–100 benih untuk mengetahui berat rata-rata awal.', 'Bila membeli dari beberapa sumber, jangan campur ukuran yang berbeda jauh dalam satu kolam.'],
  },
  {
    id: 'menghitung-benih',
    categoryId: c,
    title: 'Menghitung kebutuhan benih',
    summary: 'Jumlah benih = volume air × target kepadatan. Target kepadatan harus disesuaikan dengan sistem dan kemampuan pengelolaan Anda.',
    body: `Menghitung kebutuhan benih mencegah kolam terlalu padat atau terlalu kosong.

## Rumus dasar
Jumlah benih = volume air (m³) × target kepadatan (ekor/m³)

Contoh: kolam 3 × 2 m dengan tinggi air 0,8 m memiliki volume 4,8 m³. Dengan target 100 ekor/m³, kebutuhan benih sekitar 480 ekor.

## Menentukan target kepadatan
Tidak ada satu angka yang berlaku untuk semua kolam. Pertimbangkan:
- Sistem budidaya (konvensional tanpa aerasi vs. bioflok dengan aerasi kuat).
- Ketersediaan aerasi dan filtrasi.
- Kemudahan mengganti air.
- Pengalaman Anda.

Sebagai gambaran: RSNI3 6484.6 menyebut minimal 250 ekor/m³ untuk sistem bioflok (dengan aerasi terus-menerus). Contoh dari panduan BPTP Kalimantan Selatan untuk kolam terpal pekarangan setara sekitar 83 ekor/m² luas permukaan. Sistem tanpa aerasi sebaiknya memakai kepadatan yang jauh lebih rendah daripada bioflok.

## Cadangan benih
Banyak peternak membeli lebih sedikit dari kebutuhan untuk mengganti benih yang mati di minggu pertama. Lebih baik tanyakan kebijakan penjual soal bonus benih.

Gunakan Kalkulator Kebutuhan Benih untuk menghitung dan membandingkan kepadatan aktual dengan target Anda.`,
    tips: ['Mulai dari kepadatan sedang di siklus pertama, lalu evaluasi hasilnya.', 'Catat kepadatan yang Anda pakai di catatan siklus sebagai bahan evaluasi.'],
  },
  {
    id: 'transportasi-benih',
    categoryId: c,
    title: 'Cara transportasi benih',
    summary: 'Angkut benih dengan kantong beroksigen atau wadah berair, hindari panas, dan perjalanan sesingkat mungkin.',
    body: `Perjalanan adalah saat benih paling mudah stres.

## Persiapan
- Benih sebaiknya dipuasakan beberapa jam sebelum diangkut agar kotoran di perjalanan berkurang.
- Gunakan kantong plastik berisi air dan oksigen untuk jarak jauh, atau jeriken/drum berair dengan aerasi untuk jarak dekat.
- Jangan memasukkan benih terlalu padat dalam satu kantong.

## Selama perjalanan
- Angkut pada pagi atau sore hari saat udara lebih sejuk.
- Hindari sinar matahari langsung; letakkan kantong di tempat teduh atau di dalam kotak.
- Hindari guncangan berlebihan.

## Setibanya di lokasi
Jangan langsung menuang benih ke kolam. Lakukan aklimatisasi terlebih dahulu (lihat artikel berikutnya).

## Catat kondisi
Hitung benih yang mati saat tiba dan catat. Informasi ini berguna untuk mengevaluasi pemasok.`,
    tips: ['Siapkan kolam sepenuhnya sebelum benih dibeli, bukan sebaliknya.', 'Catat jumlah benih yang benar-benar ditebar (setelah dikurangi yang mati) sebagai benih awal di siklus.'],
  },
  {
    id: 'aklimatisasi',
    categoryId: c,
    title: 'Proses aklimatisasi',
    summary: 'Aklimatisasi menyamakan suhu dan kondisi air secara bertahap agar benih tidak kaget saat dimasukkan ke kolam.',
    body: `Aklimatisasi adalah proses penyesuaian benih dengan air kolam yang baru.

## Mengapa penting
Perbedaan suhu dan kualitas air yang mendadak membuat benih stres, bahkan bisa mati, meskipun benih itu sehat.

## Langkah umum
1. Apungkan kantong benih yang masih tertutup di permukaan kolam selama sekitar 15–30 menit agar suhu air di dalam kantong mendekati suhu kolam.
2. Buka kantong, lalu masukkan sedikit air kolam ke dalam kantong secara bertahap selama beberapa menit.
3. Miringkan kantong dan biarkan benih keluar sendiri ke kolam. Jangan menuang paksa.
4. Amati benih beberapa saat setelah ditebar.

## Bila memakai wadah terbuka
Campurkan air kolam ke wadah benih sedikit demi sedikit sampai suhu dan kondisi airnya mendekati air kolam.

## Setelah tebar
Banyak peternak tidak langsung memberi pakan di hari tebar, atau memberi dalam jumlah sangat sedikit, lalu meningkatkannya bertahap.`,
    tips: ['Ukur suhu air kantong dan air kolam; selisihnya sebaiknya kecil sebelum benih dilepas.', 'Lakukan aklimatisasi di bagian kolam yang teduh.'],
  },
  {
    id: 'teknik-penebaran',
    categoryId: c,
    title: 'Teknik penebaran benih',
    summary: 'Tebar benih pada pagi atau sore hari, setelah aklimatisasi, dan catat jumlah yang benar-benar masuk ke kolam.',
    body: `Penebaran yang tenang dan teratur membantu benih cepat beradaptasi.

## Waktu terbaik
Pagi atau sore hari saat suhu udara dan air tidak terlalu panas.

## Langkah
1. Pastikan air kolam sudah siap (suhu, pH, bau normal).
2. Lakukan aklimatisasi.
3. Lepaskan benih perlahan di beberapa titik bila kolam besar.
4. Hitung benih yang mati saat tiba dan kurangkan dari jumlah tebar.
5. Catat tanggal dan jumlah tebar di aplikasi: buat siklus baru dan ubah status menjadi "Penebaran benih".

## Pemberian pakan awal
RSNI3 6484.6 menyebut pada minggu pertama pakan diberikan 1–3% bobot biomassa per hari dengan frekuensi dua kali sehari. Sesuaikan dengan respons makan benih.

## Pantau minggu pertama
Minggu pertama adalah masa kritis. Amati nafsu makan, perilaku, dan catat bila ada kematian.`,
    tips: ['Jangan menebar saat hujan deras atau siang terik.', 'Gunakan fitur Perubahan Populasi bila Anda menebar benih tambahan beberapa hari kemudian.'],
  },
  {
    id: 'kesalahan-tebar',
    categoryId: c,
    title: 'Kesalahan umum saat menebar benih',
    summary: 'Menebar tanpa aklimatisasi, terlalu padat, ukuran tidak seragam, dan air belum siap adalah penyebab kematian awal yang sering terjadi.',
    body: `Banyak kegagalan di awal siklus berasal dari kesalahan yang bisa dihindari.

## Kesalahan yang sering terjadi
- **Tidak melakukan aklimatisasi** sehingga benih kaget suhu.
- **Menebar terlalu padat** melebihi kemampuan mengelola air.
- **Mencampur benih berbagai ukuran** dalam satu kolam.
- **Air belum siap**, misalnya air PDAM yang klorinnya belum berkurang atau kolam beton baru yang pH-nya masih tinggi.
- **Langsung memberi pakan banyak** di hari pertama sehingga sisa pakan mengotori air.
- **Menebar di siang terik**.
- **Tidak mencatat jumlah tebar** sehingga populasi dan SR tidak bisa dihitung.
- **Membeli benih dari sumber tidak jelas** demi harga murah.

## Cara menghindari
Gunakan daftar periksa: kolam siap → air siap → benih sehat dan seragam → aklimatisasi → tebar → catat → pakan sedikit dahulu.`,
    tips: ['Buat aktivitas "Persiapan kolam" di Kalender beberapa hari sebelum tanggal tebar.', 'Catat semua kejadian minggu pertama di Jurnal.'],
  },
  {
    id: 'kepadatan-tebar',
    categoryId: c,
    title: 'Kepadatan tebar berdasarkan sistem budidaya',
    summary: 'Kepadatan tebar tidak punya satu angka universal. Sesuaikan dengan sistem, ukuran kolam, aerasi, filtrasi, kualitas air, dan kemampuan pengelolaan.',
    body: `Kepadatan tebar adalah jumlah ikan per satuan volume (ekor/m³) atau luas (ekor/m²). Ini salah satu keputusan terpenting dalam budidaya.

## Mengapa tidak ada angka tunggal
Kolam dengan aerasi kuat, penggantian air rutin, dan pengelolaan limbah yang baik dapat menampung lebih banyak ikan dibanding kolam tanpa aerasi. Kepadatan yang aman di satu kolam bisa berbahaya di kolam lain.

## Faktor yang menentukan
- **Sistem budidaya**: konvensional, semi-intensif, atau bioflok.
- **Aerasi**: ada atau tidak, dan apakah berjalan 24 jam.
- **Filtrasi dan penggantian air**: seberapa mudah dan sering air bisa diganti.
- **Ukuran kolam dan tinggi air**.
- **Kualitas sumber air**.
- **Ukuran benih dan target panen**: ikan yang makin besar membutuhkan ruang lebih.
- **Kemampuan dan waktu Anda** untuk memantau.

## Contoh rujukan
- Sistem bioflok: RSNI3 6484.6 menyebut minimal 250 ekor/m³ dengan aerasi terus-menerus.
- Kolam terpal pekarangan: contoh dari BPTP Kalimantan Selatan setara ±83 ekor/m² luas permukaan dengan tinggi air 50–75 cm.

Angka di atas adalah contoh dari sumber tertentu, bukan target yang wajib diikuti.

## Saran untuk pemula
Mulailah dengan kepadatan sedang, catat hasilnya (SR, FCR, pertumbuhan), lalu naikkan perlahan di siklus berikutnya bila hasilnya baik.`,
    tips: ['Gunakan Kalkulator Kebutuhan Benih untuk melihat kepadatan aktual kolam Anda.', 'Bila ikan sering menggantung di permukaan, kepadatan mungkin terlalu tinggi untuk kondisi air Anda.'],
  },
];
