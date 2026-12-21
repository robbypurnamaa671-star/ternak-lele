import type { EducationalArticle } from '../types';

const c = 'panen';

export const ARTICLES_H: EducationalArticle[] = [
  {
    id: 'waktu-panen',
    categoryId: c,
    title: 'Menentukan waktu panen',
    summary: 'Waktu panen ditentukan oleh ukuran yang diminta pembeli, harga pasar, dan biaya pakan, bukan hanya oleh umur pemeliharaan.',
    body: `Tidak ada umur panen yang sama untuk semua kolam.

## Faktor penentu
- **Ukuran permintaan pasar**: banyak pembeli menyebut ukuran dalam "ekor per kg". Misalnya 8–10 ekor/kg berarti berat rata-rata 100–125 g per ekor.
- **Harga jual**: perhatikan harga di daerah Anda dan tren menjelang hari besar.
- **Biaya pakan**: makin lama dipelihara, makin banyak pakan. Ikan yang terlalu besar bisa lebih sulit dijual di pasar tertentu.
- **Kondisi kolam**: kepadatan biomassa dan kualitas air.

## Gambaran lama pemeliharaan
Panduan BPTP Kalimantan Selatan menyebut ikan dapat mencapai 100–300 g per ekor setelah 2–3 bulan pemeliharaan. Angka nyata sangat bergantung pada ukuran benih, pakan, suhu, dan kepadatan.

## Panen bertahap
Bila ukuran ikan beragam, panen ikan yang sudah mencapai ukuran jual terlebih dahulu. Sisa ikan dipelihara sampai mencapai ukuran. Aplikasi ini mendukung beberapa catatan panen dalam satu siklus.

## Persiapan
- Lakukan sampling untuk memastikan ukuran.
- Pastikan pembeli dan harga sebelum hari panen.
- Atur status siklus menjadi "Persiapan panen".`,
    tips: ['Hubungi pembeli satu sampai dua minggu sebelum perkiraan panen.', 'Gunakan Kalkulator Estimasi Panen untuk memperkirakan berat total.'],
  },
  {
    id: 'teknik-panen',
    categoryId: c,
    title: 'Teknik panen lele',
    summary: 'Puasakan ikan, surutkan air bertahap, tangkap dengan jaring atau serokan, dan tangani ikan dengan cepat serta hati-hati.',
    body: `Panen yang rapi menjaga kualitas ikan dan mengurangi ikan yang luka atau mati.

## Langkah umum
1. **Puasakan ikan** sekitar 12–24 jam sebelum panen agar isi perut kosong. Ikan lebih tahan saat diangkut dan kotoran berkurang.
2. **Panen pagi atau sore hari** saat cuaca sejuk.
3. **Surutkan air** secara bertahap sampai ikan mudah ditangkap.
4. **Tangkap** dengan jaring atau serokan, hindari menginjak ikan.
5. **Tampung** sementara di wadah berisi air bersih.
6. **Sortir** sesuai ukuran pesanan.
7. **Timbang** dan catat berat serta jumlah.

## Panen sebagian
Untuk panen bertahap, tangkap ikan yang besar saja dengan serokan atau sortir, tanpa menguras total.

## Catat di aplikasi
Gunakan menu Panen untuk mencatat berat, jumlah ekor (bila dihitung), harga per kg, dan pembeli. Centang "Catat sebagai pemasukan" agar otomatis masuk ke Keuangan.`,
    tips: ['Siapkan semua alat sehari sebelumnya.', 'Gunakan sarung tangan untuk menghindari patil.'],
  },
  {
    id: 'alat-panen',
    categoryId: c,
    title: 'Persiapan alat panen',
    summary: 'Siapkan jaring, serokan, wadah penampungan, timbangan, dan alat angkut sebelum hari panen.',
    body: `Alat yang lengkap membuat panen lebih cepat dan ikan tidak terlalu lama stres.

## Daftar alat
- Jaring atau waring sesuai ukuran kolam.
- Serokan berbagai ukuran.
- Ember atau bak penampungan berisi air bersih.
- Timbangan kilogram (pastikan akurat).
- Keranjang atau alat sortir.
- Pompa air untuk menyurutkan kolam.
- Wadah angkut (drum, bak, atau kantong plastik dengan oksigen).
- Sarung tangan dan sepatu bot.
- Buku/aplikasi untuk mencatat hasil timbangan.

## Pemeriksaan sebelum panen
- Timbangan dicek dengan beban yang diketahui beratnya.
- Wadah bersih dan tidak berbau bahan kimia.
- Ada cukup air bersih untuk penampungan.`,
    tips: ['Buat aktivitas "Persiapan panen" sehari sebelum panen di Kalender.', 'Sepakati cara timbang dengan pembeli sebelum panen dimulai.'],
  },
  {
    id: 'sortir-panen',
    categoryId: c,
    title: 'Penyortiran ukuran saat panen',
    summary: 'Sortir saat panen memisahkan ikan sesuai ukuran pesanan sehingga harga lebih sesuai dan ikan kecil bisa dipelihara lagi.',
    body: `Pembeli sering meminta ukuran tertentu. Sortir membantu memenuhi permintaan tersebut.

## Manfaat
- Ikan ukuran sesuai pesanan mendapat harga yang disepakati.
- Ikan yang belum mencapai ukuran dapat dikembalikan ke kolam.
- Ikan ukuran besar dapat dijual ke pasar yang berbeda.

## Cara
- Gunakan alat sortir berlubang atau pilih manual.
- Kelompokkan ke dalam beberapa wadah menurut ukuran.
- Timbang dan catat setiap kelompok bila harganya berbeda.

## Mencatat panen bertahap
Setiap penjualan dengan harga atau pembeli berbeda bisa dicatat sebagai catatan panen terpisah di siklus yang sama. Ikan yang dikembalikan ke kolam tidak perlu dicatat.`,
    tips: ['Tanyakan ke pembeli batas ukuran yang mereka terima.', 'Catat ukuran (ekor/kg) di kolom catatan panen.'],
  },
  {
    id: 'penanganan-pascapanen',
    categoryId: c,
    title: 'Penanganan ikan setelah panen',
    summary: 'Ikan hidup tetap di air bersih yang cukup oksigen dan teduh. Ikan mati segera didinginkan agar mutunya terjaga.',
    body: `Penanganan setelah panen menentukan kualitas ikan sampai ke pembeli.

## Untuk ikan hidup
- Tampung di air bersih dengan suhu tidak terlalu panas.
- Jangan terlalu padat dalam wadah penampungan.
- Beri aerasi bila menunggu lama.
- Letakkan di tempat teduh.

## Untuk ikan yang akan dijual mati/segar
- Bersihkan dari lumpur.
- Dinginkan secepatnya dengan es (rantai dingin).
- Gunakan wadah bersih dan tertutup.

## Kebersihan
- Gunakan air bersih untuk mencuci ikan.
- Jauhkan dari bahan kimia, bahan bakar, dan pestisida.
- Jangan memakai bahan pengawet berbahaya.`,
    tips: ['Ikan hidup umumnya dihargai lebih baik di banyak pasar lele; jaga agar tetap segar.', 'Siapkan es batu bila ada pesanan ikan segar.'],
  },
  {
    id: 'penyimpanan-transportasi',
    categoryId: c,
    title: 'Penyimpanan dan transportasi',
    summary: 'Angkut ikan hidup dengan air dan oksigen cukup, di waktu sejuk, dengan kepadatan wajar dan perjalanan sesingkat mungkin.',
    body: `Transportasi yang buruk dapat membuat ikan mati sebelum sampai ke pembeli.

## Transportasi ikan hidup
- Gunakan drum/bak berisi air bersih atau kantong plastik dengan oksigen.
- Angkut pada pagi atau sore hari.
- Hindari kepadatan berlebihan dalam wadah.
- Tutup wadah agar ikan tidak melompat keluar.
- Hindari sinar matahari langsung.
- Untuk perjalanan lama, sediakan aerasi portabel.

## Ikan segar (mati)
- Gunakan kotak pendingin (cool box) dengan es.
- Susun berlapis: es – ikan – es.
- Jaga drainase air lelehan es agar ikan tidak terendam air kotor.

## Kesepakatan dengan pembeli
Sepakati siapa yang menanggung risiko ikan mati dalam perjalanan dan bagaimana penimbangan dilakukan (di kolam atau di tempat tujuan).`,
    tips: ['Puasakan ikan sebelum diangkut agar air wadah tidak cepat kotor.', 'Catat biaya transportasi di Keuangan sebagai biaya operasional.'],
  },
  {
    id: 'kualitas-sebelum-jual',
    categoryId: c,
    title: 'Menjaga kualitas ikan sebelum dijual',
    summary: 'Ikan berkualitas terlihat segar, aktif (bila hidup), tidak berbau lumpur berlebih, dan bebas bahan kimia berbahaya.',
    body: `Kualitas yang baik membangun kepercayaan pembeli dan harga yang lebih baik.

## Ciri ikan berkualitas
- Hidup dan aktif, atau bila mati: mata jernih, insang merah segar, tubuh kenyal.
- Ukuran sesuai pesanan.
- Tidak ada luka besar atau bercak penyakit.
- Tidak berbau menyengat.

## Mengurangi bau lumpur
Sebagian pembeli mengeluhkan bau lumpur pada daging lele. Beberapa peternak memindahkan ikan ke air bersih yang mengalir selama beberapa waktu sebelum dijual (pemberokan). Hasilnya dapat berbeda-beda; tanyakan kebutuhan pembeli Anda.

## Hindari
- Memakai obat atau bahan kimia menjelang panen.
- Menjual ikan yang sakit.
- Menunda penjualan ikan yang sudah dipanen terlalu lama.`,
    tips: ['Minta umpan balik pembeli tentang kualitas ikan dan catat di Jurnal.', 'Konsistensi kualitas membuat pembeli kembali.'],
  },
];
