import type { EducationalArticle } from '../types';

const c = 'persiapan';

export const ARTICLES_B: EducationalArticle[] = [
  {
    id: 'memilih-lokasi',
    categoryId: c,
    title: 'Memilih lokasi kolam',
    summary: 'Lokasi yang baik dekat sumber air bersih, aman dari banjir, mudah diawasi, dan tidak mengganggu tetangga.',
    body: `Lokasi kolam memengaruhi kemudahan perawatan dan risiko usaha.

## Kriteria lokasi
- **Dekat sumber air** yang cukup dan tidak tercemar limbah pabrik, pestisida, atau limbah rumah tangga.
- **Aman dari banjir**. Air banjir bisa membawa ikan keluar dan mencemari kolam.
- **Mudah diawasi** setiap hari, idealnya dekat rumah.
- **Ada akses listrik** bila memakai pompa atau aerator.
- **Ada peneduh sebagian**. Sinar matahari penuh sepanjang hari dapat membuat suhu air naik pada siang hari.
- **Akses jalan** untuk mengangkut benih, pakan, dan hasil panen.

## Pertimbangan lingkungan
Kolam lele dapat menimbulkan bau, terutama saat membuang air dan lumpur. Pertimbangkan jarak dengan rumah tetangga dan siapkan tempat pembuangan air yang tidak mencemari sumur atau saluran warga. Air buangan kolam dapat dimanfaatkan untuk menyiram tanaman.

## Perizinan
Untuk skala usaha, tanyakan ketentuan di desa atau dinas perikanan setempat agar usaha berjalan tanpa masalah dengan lingkungan sekitar.`,
    tips: ['Amati lokasi saat musim hujan untuk melihat apakah ada genangan.', 'Bicarakan rencana kolam dengan tetangga sejak awal.'],
  },
  {
    id: 'menentukan-jenis-kolam',
    categoryId: c,
    title: 'Menentukan jenis kolam',
    summary: 'Pilih jenis kolam berdasarkan modal, luas lahan, rencana kapasitas, dan pengalaman Anda.',
    body: `Tidak ada satu jenis kolam yang paling cocok untuk semua orang. Gunakan pertanyaan berikut sebagai panduan.

## Pertanyaan kunci
- **Berapa modal Anda?** Kolam terpal paling murah dan cepat dibuat; kolam beton butuh modal lebih besar tetapi awet.
- **Berapa luas lahan?** Lahan sempit cocok untuk terpal, drum, atau bioflok bundar. Lahan luas memungkinkan kolam tanah.
- **Apakah tanah milik sendiri?** Kolam permanen (beton/tanah) lebih cocok di lahan milik sendiri. Terpal mudah dipindah.
- **Seberapa berpengalaman Anda?** Sistem bioflok membutuhkan pemahaman kualitas air dan listrik yang stabil. Pemula sebaiknya mulai dari sistem yang lebih sederhana.
- **Bagaimana ketersediaan air dan listrik?**

## Ringkasan cepat
- Pemula, modal kecil, lahan sempit: **kolam terpal** atau wadah kecil.
- Lahan milik sendiri, ingin jangka panjang: **kolam beton**.
- Lahan luas dengan tanah yang mampu menahan air: **kolam tanah**.
- Sudah berpengalaman, listrik stabil, ingin padat tebar tinggi: **bioflok**.

Baca kategori "Jenis Kolam Lele" untuk penjelasan lengkap tiap jenis.`,
    tips: ['Mulai dengan satu atau dua kolam dulu sebelum menambah.', 'Gunakan Kalkulator Modal Awal untuk membandingkan biaya tiap jenis kolam.'],
  },
  {
    id: 'persiapan-kolam',
    categoryId: c,
    title: 'Persiapan kolam sebelum digunakan',
    summary: 'Bersihkan, periksa kebocoran, dan siapkan kolam sebelum diisi air agar benih masuk ke lingkungan yang aman.',
    body: `Persiapan yang baik mengurangi risiko kematian di minggu-minggu awal.

## Langkah umum
1. **Bersihkan kolam** dari kotoran, lumpur sisa, dan benda tajam.
2. **Periksa kebocoran** pada terpal, sambungan pipa, atau dinding beton.
3. **Kolam beton baru**: rendam dan bilas berulang kali sebelum dipakai untuk mengurangi sisa semen yang membuat air bersifat basa. Banyak peternak merendam beberapa hari lalu membuang airnya.
4. **Kolam tanah**: keringkan dasar kolam beberapa hari, buang lumpur hitam berlebih, dan perbaiki pematang. Pengapuran dasar kolam sering dilakukan untuk memperbaiki pH tanah; tanyakan takarannya ke penyuluh karena bergantung jenis tanah.
5. **Pasang saluran** pemasukan, pembuangan, dan saringan agar ikan tidak lolos.
6. **Siapkan peneduh dan penutup** (jaring) untuk mencegah hewan pemangsa seperti burung, ular, atau biawak.

## Setelah kolam siap
Isi air dan biarkan beberapa hari sebelum benih ditebar agar kondisi air lebih stabil. Lihat artikel "Pengisian air kolam" dan "Pengelolaan air awal".`,
    tips: ['Catat tanggal persiapan kolam di Kalender agar jadwal tebar terencana.', 'Jangan memakai pestisida atau bahan kimia keras untuk membersihkan kolam.'],
  },
  {
    id: 'pengisian-air',
    categoryId: c,
    title: 'Pengisian air kolam',
    summary: 'Gunakan air bersih dari sumber yang jelas. Untuk pembesaran di pekarangan, tinggi air 50–75 cm sering sudah cukup.',
    body: `Air adalah "rumah" bagi ikan. Kualitas air awal sangat menentukan.

## Sumber air
- **Air sumur** atau mata air: umumnya bersih, tetapi bisa rendah oksigen bila langsung dari dalam tanah. Endapkan atau beri aerasi terlebih dahulu.
- **Air sungai/irigasi**: periksa kemungkinan tercemar limbah atau pestisida. Pasang saringan.
- **Air PDAM**: mengandung klorin untuk desinfeksi yang dapat membahayakan ikan. Endapkan beberapa hari atau beri aerasi agar klorin berkurang sebelum benih ditebar.
- **Air hujan**: bersifat lebih asam; jangan menjadi satu-satunya sumber air tanpa pemantauan pH.

## Tinggi air
Panduan pembesaran lele di kolam pekarangan dari BPTP Kalimantan Selatan menyebut tinggi air 50–75 cm sudah cukup untuk pembesaran. RSNI3 6484.6 untuk sistem bioflok menyebut volume air minimal 1 m³ dengan kedalaman 0,8–1,0 m. Untuk benih yang baru ditebar, sebagian peternak memulai dengan air lebih dangkal lalu menambahnya bertahap.

## Catat volume air
Isi ukuran kolam di aplikasi agar volume air terhitung. Volume dipakai untuk menghitung kepadatan tebar.`,
    tips: ['Ukur suhu dan pH air setelah pengisian dan catat di menu Kualitas Air.', 'Hindari mengisi kolam dengan air dari sumber yang belum Anda kenal kualitasnya.'],
  },
  {
    id: 'pengelolaan-air-awal',
    categoryId: c,
    title: 'Pengelolaan air awal',
    summary: 'Diamkan air beberapa hari sebelum tebar, pastikan suhu dan pH sesuai, dan siapkan aerasi bila diperlukan.',
    body: `Air yang baru diisi belum tentu langsung siap untuk benih.

## Mengapa air perlu "didiamkan"
- Memberi waktu klorin (air PDAM) berkurang.
- Suhu air menyesuaikan dengan lingkungan.
- Pada sebagian sistem, peternak sengaja menumbuhkan plankton atau bakteri baik sebelum tebar. Air berwarna hijau muda atau kecoklatan cerah sering dianggap tanda air "sudah jadi".

## Periksa sebelum menebar
- **Suhu**: SNI 6484.3:2014 dan RSNI3 6484.6 menyebut rentang 25–30 °C untuk lele.
- **pH**: panduan umum 6,5–8,5 (RSNI bioflok menyebut 6,5–8).
- **Bau**: air tidak boleh berbau busuk atau menyengat.

## Probiotik dan bahan tambahan
Banyak produk probiotik beredar di pasaran. Bila memakainya, ikuti petunjuk pada label dan pilih produk yang terdaftar resmi. Probiotik bukan pengganti pengelolaan air dan pakan yang baik.`,
    tips: ['Ukur suhu pada pagi dan siang hari untuk melihat seberapa besar perubahan harian.', 'Bila ragu dengan kondisi air, tunda penebaran satu atau dua hari.'],
    note: 'Rentang parameter air adalah panduan umum. Kebutuhan dapat berbeda menurut umur ikan, kepadatan, dan sistem budidaya.',
  },
  {
    id: 'persiapan-peralatan',
    categoryId: c,
    title: 'Persiapan peralatan budidaya',
    summary: 'Siapkan peralatan dasar seperti serokan, ember, timbangan, termometer, dan wadah pakan sebelum benih datang.',
    body: `Peralatan sederhana sudah cukup untuk memulai, asalkan tersedia sejak awal.

## Peralatan dasar
- **Serokan (seser)** berbagai ukuran untuk menangkap ikan dan membuang kotoran.
- **Ember dan baskom** untuk aklimatisasi, sampling, dan panen.
- **Timbangan** (gram untuk sampling, kilogram untuk pakan dan panen).
- **Termometer air** untuk memantau suhu.
- **Wadah pakan tertutup** agar pakan tidak lembap dan berjamur.
- **Selang dan pompa air** untuk pengisian dan penggantian air.
- **Jaring penutup** untuk mencegah pemangsa.

## Peralatan tambahan (sesuai sistem)
- **pH meter atau kertas lakmus/test kit pH**.
- **Test kit amonia/nitrit** bila ingin memantau lebih teliti.
- **Aerator/blower** — wajib untuk sistem bioflok dan padat tebar tinggi.
- **Genset atau sumber listrik cadangan** untuk sistem yang bergantung pada aerasi.
- **Alat sortir** (keranjang atau bak sortir berlubang).

## Simpan dengan baik
Bersihkan peralatan setelah dipakai, terutama bila dipakai bergantian di beberapa kolam, agar tidak menjadi jalur penularan penyakit.`,
    tips: ['Catat pembelian peralatan sebagai biaya investasi di menu Keuangan.', 'Simpan pakan di tempat kering, sejuk, dan terangkat dari lantai.'],
  },
  {
    id: 'sumber-benih',
    categoryId: c,
    title: 'Memilih sumber benih berkualitas',
    summary: 'Beli benih dari pembenih yang jelas, bisa ditanya riwayatnya, dan memberi benih seragam serta sehat.',
    body: `Benih yang baik adalah modal awal keberhasilan. Benih yang buruk sulit diperbaiki oleh pakan sebagus apa pun.

## Ciri sumber benih yang baik
- Pembenih atau balai benih yang jelas alamatnya dan bisa dikunjungi.
- Bersedia menjelaskan jenis induk, umur benih, dan ukuran.
- Benih sudah disortir sehingga ukurannya seragam.
- Ada rekomendasi dari peternak lain atau penyuluh setempat.
- Jarak tidak terlalu jauh sehingga waktu perjalanan singkat.

## Hal yang perlu ditanyakan
- Ukuran dan umur benih.
- Pakan yang selama ini diberikan (agar Anda bisa menyesuaikan).
- Apakah ada kematian tinggi pada kelompok benih tersebut.
- Jumlah lebihan (bonus) yang biasanya diberikan untuk mengganti benih yang mati di perjalanan.

## Hindari
- Benih dengan ukuran sangat beragam dalam satu kantong.
- Benih yang terlihat lemas, luka, atau berwarna pucat tidak wajar.
- Pembelian dari sumber tidak jelas hanya karena harganya jauh lebih murah.`,
    tips: ['Catat sumber benih di data siklus agar bisa membandingkan hasil antarpemasok.', 'Kunjungi lokasi pembenih bila memungkinkan sebelum membeli dalam jumlah besar.'],
  },
];
