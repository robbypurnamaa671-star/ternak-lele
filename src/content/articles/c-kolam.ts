import type { EducationalArticle } from '../types';

const c = 'kolam';

export const ARTICLES_C: EducationalArticle[] = [
  {
    id: 'kolam-terpal',
    categoryId: c,
    title: 'Kolam terpal',
    summary: 'Pilihan populer untuk pemula: murah, cepat dibuat, dan bisa dipindah, tetapi rawan bocor dan suhunya lebih cepat berubah.',
    body: `Kolam terpal dibuat dari lembaran terpal yang dibentuk dengan rangka kayu, bambu, besi, atau dinding bata. Bentuknya bisa persegi atau bundar.

## Kelebihan
- Modal awal relatif rendah dibanding kolam beton.
- Cepat dibuat dan bisa dipindah.
- Mudah dibersihkan dan dikuras.
- Cocok untuk lahan sempit dan pekarangan.

## Kekurangan
- Terpal bisa bocor atau robek, terutama bila terkena benda tajam atau sinar matahari terus-menerus.
- Umur pakai lebih pendek dibanding beton.
- Suhu air lebih cepat naik-turun karena dinding tipis; peneduh sangat membantu.

## Biaya relatif
Rendah sampai sedang, tergantung ketebalan terpal dan bahan rangka.

## Tips pembuatan
- Pilih terpal yang memang ditujukan untuk kolam ikan dan cukup tebal.
- Ratakan dan bersihkan dasar dari batu atau akar tajam sebelum terpal dipasang.
- Pasang saluran pembuangan di bagian dasar agar penggantian air mudah.

Panduan BPTP Kalimantan Selatan (2012) mencontohkan kolam terpal 10 × 6 m untuk pembesaran 5.000 ekor benih. Contoh ini bukan standar baku; kapasitas tetap harus disesuaikan dengan kemampuan Anda mengelola air.`,
    tips: ['Lapisi dasar dengan karung atau sekam sebelum terpal dipasang agar tidak mudah robek.', 'Simpan potongan terpal cadangan untuk menambal kebocoran kecil.'],
  },
  {
    id: 'kolam-beton',
    categoryId: c,
    title: 'Kolam beton',
    summary: 'Awet dan mudah dirawat, cocok untuk usaha jangka panjang di lahan milik sendiri, tetapi modal awalnya lebih besar.',
    body: `Kolam beton dibuat dari bata dan semen atau cor beton. Sering dipakai peternak yang ingin usaha berjalan bertahun-tahun.

## Kelebihan
- Tahan lama bila dibuat dengan baik.
- Mudah dibersihkan dan dikuras.
- Tidak mudah bocor dan aman dari hewan penggali.
- Bentuk dan ukuran bisa dirancang sesuai kebutuhan.

## Kekurangan
- Modal awal paling besar di antara pilihan umum.
- Permanen sehingga tidak bisa dipindah.
- Kolam baru perlu dinetralkan dulu karena sisa semen membuat air bersifat basa (pH tinggi).

## Biaya relatif
Sedang sampai tinggi.

## Tips
- Buat dasar kolam sedikit miring ke arah saluran pembuangan.
- Rendam dan bilas kolam baru berulang kali sebelum dipakai, lalu ukur pH air sebelum menebar benih.
- Permukaan dinding yang halus mengurangi luka pada ikan.`,
    tips: ['Ukur pH air kolam beton baru sebelum menebar benih.', 'Catat biaya pembuatan kolam sebagai biaya investasi, bukan biaya satu siklus.'],
  },
  {
    id: 'kolam-tanah',
    categoryId: c,
    title: 'Kolam tanah',
    summary: 'Memanfaatkan tanah sebagai dasar dan dinding. Cocok untuk lahan luas, tetapi perlu pengelolaan dasar kolam dan pematang.',
    body: `Kolam tanah adalah kolam tradisional yang digali langsung di tanah.

## Kelebihan
- Biaya pembuatan bisa rendah bila lahan dan tenaga tersedia.
- Lingkungan lebih alami; pakan alami dapat tumbuh.
- Cocok untuk kolam berukuran besar.

## Kekurangan
- Membutuhkan lahan luas dan tanah yang mampu menahan air (tidak terlalu berpasir).
- Rawan bocor di pematang dan digali hewan.
- Lumpur menumpuk di dasar dan perlu dikelola tiap siklus.
- Panen lebih sulit dibanding kolam terpal atau beton.

## Biaya relatif
Rendah sampai sedang, sangat bergantung pada biaya penggalian.

## Persiapan khas kolam tanah
- Pengeringan dasar kolam beberapa hari setelah panen.
- Pembuangan lumpur hitam berlebih.
- Pengapuran dasar bila tanah asam (takaran tergantung jenis tanah; konsultasikan ke penyuluh).
- Perbaikan pematang yang bocor.

## Menghitung volume
Dinding kolam tanah biasanya miring. Gunakan bentuk "Trapesium" di Kalkulator Volume dengan memasukkan ukuran permukaan dan dasar kolam.`,
    tips: ['Tanam rumput di pematang untuk mengurangi erosi.', 'Pasang saringan di saluran masuk agar ikan liar dan pemangsa tidak ikut masuk.'],
  },
  {
    id: 'kolam-bioflok',
    categoryId: c,
    title: 'Kolam bioflok',
    summary: 'Sistem padat tebar tinggi yang memanfaatkan gumpalan bakteri (flok) untuk mengolah limbah. Hemat lahan, tetapi wajib aerasi terus-menerus dan pemantauan ketat.',
    body: `Bioflok adalah sistem budidaya yang menumbuhkan gumpalan mikroorganisme (flok) di dalam air. Flok membantu mengolah amonia dari kotoran ikan dan sisa pakan, serta dapat menjadi pakan tambahan.

## Ciri sistem bioflok
- Biasanya memakai kolam bundar dari terpal atau beton dengan rangka besi.
- Aerasi kuat dan terus-menerus 24 jam agar flok tetap melayang dan oksigen cukup.
- Penambahan sumber karbon (misalnya molase) dan probiotik untuk menjaga keseimbangan bakteri.
- Padat tebar tinggi. RSNI3 6484.6 (produksi lele sistem bioflok) menyebut kepadatan minimal 250 ekor/m³.

## Kelebihan
- Hemat lahan dan hemat air karena penggantian air lebih jarang.
- Produksi per meter persegi bisa tinggi.

## Kekurangan dan risiko
- Bergantung penuh pada listrik. Aerator mati beberapa jam dapat menyebabkan kematian massal.
- Butuh pemahaman kualitas air yang lebih baik dan pemantauan rutin.
- Biaya awal (aerator, instalasi listrik, genset) lebih tinggi.

## Parameter yang dipantau (RSNI3 6484.6)
- Suhu 25–30 °C, pH 6,5–8, oksigen terlarut > 2 mg/L, total amonia nitrogen < 5 mg/L.
- Volume flok: bila < 20 ml/L perlu tambahan karbon organik; bila > 200 ml/L lakukan penggantian air 15–20%.

## Untuk siapa?
Lebih cocok bagi peternak yang sudah berpengalaman, memiliki listrik stabil dan cadangan daya. Pemula sebaiknya belajar dahulu di sistem konvensional atau mengikuti pelatihan.`,
    tips: ['Siapkan genset atau sumber listrik cadangan sebelum memulai bioflok.', 'Pilih preset "Bioflok" di Pengaturan agar rentang referensi air sesuai sistem Anda.'],
    note: 'Angka mengacu pada Rancangan SNI (RSNI3) 6484.6 produksi lele sistem bioflok. Praktik di lapangan bisa berbeda.',
  },
  {
    id: 'kolam-drum',
    categoryId: c,
    title: 'Kolam drum atau wadah skala kecil',
    summary: 'Cocok untuk belajar dan lahan sangat sempit. Murah dan mudah, tetapi volumenya kecil sehingga kualitas air cepat berubah.',
    body: `Drum plastik, tong, atau bak kecil dapat dipakai untuk memelihara lele dalam jumlah sedikit.

## Kelebihan
- Sangat murah dan mudah didapat.
- Tidak butuh lahan luas; cocok untuk pekarangan, teras, atau sekolah.
- Sarana belajar yang baik sebelum memulai skala lebih besar.

## Kekurangan
- Volume air kecil sehingga suhu dan kualitas air cepat berubah.
- Jumlah ikan terbatas; secara ekonomi lebih cocok untuk konsumsi sendiri atau belajar.
- Perlu penggantian air lebih sering bila jumlah ikan banyak.

## Tips
- Gunakan wadah bekas yang tidak pernah dipakai untuk bahan kimia berbahaya.
- Letakkan di tempat teduh.
- Jangan menebar terlalu banyak ikan untuk volume yang kecil.
- Hitung volume dengan bentuk "Bulat" di Kalkulator Volume (diameter dan tinggi air).`,
    tips: ['Cuci wadah bekas berulang kali dan pastikan tidak berbau bahan kimia.', 'Wadah kecil cocok untuk praktik sampling dan belajar membaca perilaku ikan.'],
  },
  {
    id: 'memilih-jenis-kolam',
    categoryId: c,
    title: 'Panduan memilih jenis kolam',
    summary: 'Bandingkan modal, luas lahan, kapasitas, dan pengalaman sebelum memilih. Kolam terpal paling aman untuk pemula.',
    body: `Gunakan tabel ringkas berikut sebagai titik awal, lalu sesuaikan dengan kondisi Anda.

## Berdasarkan modal
- **Modal kecil**: kolam terpal, drum/wadah kecil.
- **Modal sedang**: kolam terpal ukuran besar, kolam tanah.
- **Modal besar**: kolam beton, bioflok dengan instalasi lengkap.

## Berdasarkan luas lahan
- **Sangat sempit (< 5 m²)**: drum, terpal bundar kecil.
- **Sempit (5–30 m²)**: terpal, bioflok bundar, beton kecil.
- **Luas**: kolam tanah atau beberapa kolam beton/terpal.

## Berdasarkan kapasitas yang diinginkan
Kapasitas tidak hanya ditentukan ukuran kolam, tetapi juga sistem pengelolaan air. Sistem dengan aerasi kuat dan pengelolaan limbah yang baik dapat menampung lebih banyak ikan per m³ dibanding sistem tanpa aerasi. Jangan menyamakan kepadatan antarjenis kolam.

## Berdasarkan pengalaman
- **Pemula**: terpal atau beton dengan kepadatan sedang.
- **Menengah**: menambah jumlah kolam, mulai memakai aerasi.
- **Berpengalaman**: bioflok atau sistem padat tebar tinggi lainnya.

## Langkah berikutnya
1. Tentukan jenis kolam.
2. Hitung volume dengan Kalkulator Volume.
3. Hitung kebutuhan modal dengan Kalkulator Modal Awal.
4. Tambahkan kolam di menu Budidaya → Kolam.`,
    tips: ['Lebih baik dua kolam kecil daripada satu kolam besar: risiko terbagi dan sortir lebih mudah.', 'Kunjungi peternak di sekitar Anda untuk melihat jenis kolam yang cocok dengan kondisi setempat.'],
  },
];
