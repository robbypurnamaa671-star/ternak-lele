import type { EducationalArticle } from '../types';

const c = 'perawatan';

export const ARTICLES_G: EducationalArticle[] = [
  {
    id: 'pemantauan-pertumbuhan',
    categoryId: c,
    title: 'Pemantauan pertumbuhan ikan',
    summary: 'Pantau pertumbuhan dengan sampling berkala agar takaran pakan, jadwal sortir, dan perkiraan panen lebih tepat.',
    body: `Pertumbuhan adalah indikator utama apakah budidaya berjalan baik.

## Apa yang dipantau
- **Berat rata-rata per ekor** dari sampling.
- **Pertambahan berat** dibanding sampling sebelumnya.
- **Keseragaman ukuran** (apakah ada ikan yang jauh lebih besar/kecil).
- **Nafsu makan dan perilaku**.

## Seberapa sering
Panduan BPTP Kalimantan Selatan menyarankan menimbang sampel 10 ekor setiap minggu untuk menyesuaikan takaran pakan. Banyak peternak melakukan sampling setiap 1–2 minggu.

## Faktor yang memengaruhi pertumbuhan
- Kualitas dan jenis benih.
- Kualitas dan jumlah pakan.
- Kualitas air dan suhu.
- Kepadatan tebar.
- Kesehatan ikan.
- Keseragaman ukuran (kanibalisme).

## Membaca grafik
Di aplikasi ini, grafik berat rata-rata pada halaman Sampling dan detail siklus menunjukkan tren. Pertumbuhan yang melambat tiba-tiba adalah tanda untuk memeriksa air, pakan, atau kesehatan ikan.`,
    tips: ['Lakukan sampling pada jam yang sama dan sebelum pemberian pakan.', 'Bandingkan kurva pertumbuhan antarsiklus untuk menilai perbaikan.'],
  },
  {
    id: 'sampling-berat',
    categoryId: c,
    title: 'Sampling berat ikan',
    summary: 'Sampling adalah menimbang sebagian ikan untuk memperkirakan berat rata-rata seluruh populasi. Hasilnya estimasi, bukan angka pasti.',
    body: `Menimbang seluruh ikan tidak praktis. Sampling memakai sebagian ikan sebagai perwakilan.

## Langkah sampling
1. Siapkan ember berisi air dan timbangan (gram).
2. Timbang ember berisi air terlebih dahulu (atau gunakan fungsi tara).
3. Tangkap ikan dari **beberapa titik** kolam secara acak, bukan hanya yang mudah ditangkap.
4. Hitung jumlah ikan dan timbang totalnya.
5. Berat rata-rata = total berat ÷ jumlah ikan.
6. Kembalikan ikan ke kolam dengan hati-hati.
7. Catat di menu Sampling.

## Berapa banyak sampel?
Makin banyak sampel, makin mewakili, tetapi juga makin mengganggu ikan. Panduan BPTP Kalimantan Selatan memakai 10 ekor per minggu; banyak peternak memakai 20–50 ekor tergantung jumlah populasi.

## Estimasi biomassa
Biomassa = perkiraan populasi × berat rata-rata. Populasi diambil dari catatan (benih awal dikurangi kematian dan panen) atau perkiraan Anda.

## Keterbatasan
- Ikan yang mudah ditangkap belum tentu mewakili seluruh kolam.
- Kesalahan kecil pada populasi berpengaruh besar pada biomassa.
- Gunakan hasil sampling sebagai perkiraan yang terus diperbarui.`,
    tips: ['Jangan memberi pakan sebelum sampling agar berat tidak bias.', 'Lakukan sampling dengan cepat agar ikan tidak stres.'],
  },
  {
    id: 'sortir-ukuran',
    categoryId: c,
    title: 'Sortir ukuran ikan',
    summary: 'Sortir memisahkan ikan menurut ukuran agar pertumbuhan lebih seragam dan kanibalisme berkurang.',
    body: `Ikan dalam satu kolam tidak tumbuh sama cepat. Lama-lama ukuran menjadi beragam.

## Mengapa perlu sortir
- Mengurangi kanibalisme (ikan besar memangsa yang kecil).
- Ikan kecil mendapat kesempatan makan yang lebih adil.
- Memudahkan pemilihan ukuran pelet.
- Memudahkan panen bertahap sesuai permintaan pasar.

## Kapan sortir
- Saat sampling menunjukkan ukuran sangat beragam.
- Secara berkala, misalnya setiap beberapa minggu, sesuai kondisi.

## Cara sortir
1. Puasakan ikan beberapa jam sebelumnya.
2. Siapkan wadah atau kolam tujuan dengan air yang kondisinya mirip.
3. Gunakan alat sortir (keranjang/bak berlubang) atau pilih manual.
4. Pindahkan ikan dengan hati-hati dan cepat.
5. Lakukan pada pagi atau sore hari.

## Mencatat di aplikasi
Bila ikan dipindah ke kolam lain, catat di detail siklus → Perubahan populasi → "Dipindah keluar". Di kolam tujuan, buat siklus baru atau catat "Tebar tambahan" agar populasi tiap kolam tetap akurat.`,
    tips: ['Buat aktivitas "Sortir ikan" di Kalender setiap beberapa minggu.', 'Hindari sortir saat cuaca panas terik.'],
  },
  {
    id: 'kanibalisme',
    categoryId: c,
    title: 'Mengurangi risiko kanibalisme',
    summary: 'Kanibalisme dipicu ukuran tidak seragam, pakan kurang, dan kepadatan tinggi. Sortir dan pakan teratur adalah kunci pencegahan.',
    body: `Kanibalisme adalah perilaku ikan memangsa sesamanya. Pada lele, kanibalisme bisa menurunkan jumlah ikan secara signifikan tanpa terlihat sebagai ikan mati.

## Penyebab
- Perbedaan ukuran yang besar dalam satu kolam.
- Pakan kurang atau jadwal tidak teratur.
- Kepadatan terlalu tinggi.
- Benih dari sumber berbeda dengan ukuran berbeda dicampur.

## Tanda kanibalisme
- Populasi saat panen jauh lebih sedikit daripada catatan, padahal kematian yang terlihat sedikit.
- Ada ikan dengan luka gigitan pada ekor atau tubuh.
- Beberapa ikan tumbuh jauh lebih besar dari yang lain.

## Pencegahan
- Tebar benih dengan ukuran seragam.
- Beri pakan cukup dengan jadwal teratur.
- Sortir berkala.
- Sediakan tempat berlindung secukupnya bila sesuai sistem Anda.
- Jangan menunda panen terlalu lama ketika sebagian ikan sudah besar.

## Dampak pada catatan
Ikan yang dimangsa tidak tercatat sebagai kematian. Karena itu populasi tercatat bisa lebih tinggi dari kenyataan. Lakukan koreksi populasi bila Anda menghitung ulang ikan.`,
    tips: ['Lakukan panen bertahap untuk ikan yang sudah besar lebih dulu.', 'Gunakan Koreksi populasi (−) bila hitungan nyata lebih sedikit dari catatan.'],
  },
  {
    id: 'kepadatan-kolam',
    categoryId: c,
    title: 'Mengelola kepadatan kolam',
    summary: 'Seiring ikan membesar, biomassa per m³ meningkat. Pantau biomassa dan pindahkan atau panen sebagian ikan bila kolam terlalu padat.',
    body: `Jumlah ikan bisa sama, tetapi beban kolam terus bertambah karena ikan makin besar.

## Kepadatan berubah seiring waktu
Contoh: 1.000 ekor dengan berat 10 g = 10 kg biomassa. Saat berat rata-rata 100 g, biomassa menjadi 100 kg di kolam yang sama. Kebutuhan oksigen dan limbah ikut naik.

## Tanda kolam terlalu padat
- Ikan sering menggantung di permukaan.
- Air cepat kotor dan berbau meski pakan sudah sesuai.
- Pertumbuhan melambat.
- Kanibalisme meningkat.

## Langkah pengelolaan
- Pantau estimasi biomassa dari sampling.
- Tambah aerasi bila memungkinkan.
- Perbanyak penggantian air.
- Pindahkan sebagian ikan ke kolam lain (sortir).
- Lakukan panen bertahap untuk ikan yang sudah mencapai ukuran jual.

Estimasi biomassa per kolam tersedia di detail siklus setelah Anda mencatat sampling.`,
    tips: ['Perhatikan biomassa, bukan hanya jumlah ekor.', 'Rencanakan kolam cadangan untuk hasil sortir.'],
  },
  {
    id: 'ikan-tidak-sehat',
    categoryId: c,
    title: 'Mengidentifikasi ikan yang tidak sehat',
    summary: 'Ikan tidak sehat biasanya terlihat dari perilaku, nafsu makan, dan kondisi tubuh. Kenali tanda awal agar masalah tidak meluas.',
    body: `Mengenali tanda awal membantu Anda bertindak sebelum masalah membesar.

## Tanda perilaku
- Memisahkan diri dari kelompok.
- Berenang lambat, miring, atau berputar.
- Menggantung di permukaan atau diam di sudut kolam.
- Menggosokkan tubuh ke dinding kolam.
- Tidak merespons pakan.

## Tanda fisik
- Luka, borok, atau bercak putih/merah pada kulit.
- Sirip geripis atau rusak.
- Perut kembung.
- Warna tubuh berubah pucat atau gelap tidak wajar.
- Lendir berlebih.
- Insang pucat atau berwarna tidak normal (bila diperiksa).

## Langkah awal
1. Catat gejala dan jumlah ikan yang terdampak.
2. Periksa kualitas air (suhu, bau, warna; ukur bila ada alat).
3. Pisahkan ikan yang sakit bila memungkinkan.
4. Angkat ikan mati secepatnya.
5. Kurangi pakan sementara.
6. Hubungi penyuluh perikanan bila kematian bertambah.

Lihat Pusat Informasi Kesehatan Ikan untuk panduan per gejala. Aplikasi ini tidak memberikan diagnosis pasti; gejala yang sama bisa memiliki beberapa penyebab.`,
    tips: ['Foto ikan yang bergejala dan simpan di Jurnal untuk ditunjukkan ke penyuluh.', 'Jangan memberi obat atau antibiotik tanpa anjuran tenaga ahli.'],
  },
  {
    id: 'kebersihan-kolam',
    categoryId: c,
    title: 'Menjaga kebersihan kolam',
    summary: 'Kolam yang bersih mengurangi risiko penyakit. Buang kotoran, angkat ikan mati, bersihkan alat, dan cegah hewan liar masuk.',
    body: `Kebersihan adalah bentuk pencegahan penyakit yang paling murah.

## Rutinitas harian
- Angkat ikan mati sesegera mungkin dan kubur atau buang jauh dari kolam.
- Buang sampah dan daun yang masuk ke kolam.
- Periksa saluran masuk dan keluar agar tidak tersumbat.

## Rutinitas berkala
- Buang lumpur dan sisa pakan dari dasar kolam.
- Bersihkan dinding kolam dari lumut berlebih.
- Bersihkan batu aerasi dan selang.

## Biosekuriti sederhana
- Gunakan alat terpisah untuk tiap kolam, atau bersihkan sebelum dipakai di kolam lain.
- Cuci tangan sebelum dan sesudah menangani ikan.
- Batasi hewan peliharaan dan hewan liar mendekati kolam.
- Jangan langsung mencampur ikan baru dengan ikan lama tanpa pengamatan.

## Antarsiklus
Setelah panen, kuras, bersihkan, dan keringkan kolam sebelum memulai siklus baru.`,
    tips: ['Buat aktivitas "Pembersihan kolam" berulang di Kalender.', 'Simpan alat di tempat kering dan teduh setelah dibersihkan.'],
  },
];
