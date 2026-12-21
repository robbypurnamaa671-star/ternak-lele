import type { EducationalArticle } from '../types';

const c = 'air';
const NOTE = 'Rentang parameter adalah panduan umum dari sumber yang disebutkan, bukan jaminan mutlak. Kebutuhan dapat berbeda menurut umur ikan, kepadatan, dan sistem budidaya.';

export const ARTICLES_F: EducationalArticle[] = [
  {
    id: 'pentingnya-kualitas-air',
    categoryId: c,
    title: 'Pentingnya kualitas air',
    summary: 'Kualitas air memengaruhi nafsu makan, pertumbuhan, kesehatan, dan kelangsungan hidup ikan. Banyak masalah budidaya berawal dari air.',
    body: `Ikan hidup, makan, bernapas, dan membuang kotoran di dalam air yang sama. Karena itu kualitas air adalah fondasi budidaya.

## Dampak air yang buruk
- Nafsu makan turun sehingga pertumbuhan melambat.
- Ikan stres dan lebih mudah terserang penyakit.
- Pakan terbuang dan FCR memburuk.
- Pada kondisi berat, kematian massal.

## Parameter yang umum dipantau
- **Suhu**
- **pH**
- **Oksigen terlarut (DO)**
- **Amonia dan nitrit**
- **Warna dan bau air** (pengamatan visual)

## Mengukur vs. menilai
Ada perbedaan penting antara:
- **Hasil pengukuran**: angka dari alat (termometer, pH meter, test kit, DO meter).
- **Penilaian pengamatan**: warna, bau, dan perilaku ikan yang Anda amati.

Keduanya berguna. Aplikasi ini mencatat keduanya secara terpisah dan tidak pernah mengisi angka yang tidak Anda ukur.

## Mulai dari yang sederhana
Bila belum punya alat lengkap, mulailah dengan termometer dan pengamatan harian warna, bau, serta perilaku ikan. Tambahkan pH meter atau test kit secara bertahap.`,
    tips: ['Ukur pada jam yang sama setiap hari agar hasilnya bisa dibandingkan.', 'Catat juga cuaca saat itu di kolom catatan.'],
    note: NOTE,
  },
  {
    id: 'suhu-air',
    categoryId: c,
    title: 'Mengenal suhu air',
    summary: 'Lele tumbuh baik pada suhu sekitar 25–30 °C. Suhu rendah menurunkan nafsu makan; suhu yang naik-turun drastis membuat ikan stres.',
    body: `Ikan berdarah dingin: suhu tubuh dan metabolismenya mengikuti suhu air.

## Rentang referensi
SNI 6484.3:2014 (ikan lele dumbo) dan RSNI3 6484.6 (sistem bioflok) menyebut suhu 25–30 °C.

## Dampak suhu
- **Terlalu rendah**: metabolisme dan nafsu makan turun. RSNI3 6484.6 menganjurkan pakan dikurangi menjadi ±80% dari biasanya bila suhu di bawah 24 °C.
- **Terlalu tinggi**: kebutuhan oksigen naik sementara oksigen terlarut justru berkurang.
- **Perubahan mendadak** (misalnya setelah hujan deras): ikan stres.

## Cara mengelola
- Pasang peneduh sebagian di atas kolam.
- Jaga tinggi air yang memadai; air yang terlalu dangkal lebih cepat panas.
- Saat cuaca dingin atau hujan panjang, kurangi pakan dan amati nafsu makan.
- Di dataran tinggi yang dingin, pertimbangkan kolam tertutup atau peneduh plastik.

## Cara mengukur
Gunakan termometer air. Ukur pada pagi hari (biasanya paling dingin) dan siang hari (paling panas) untuk melihat rentang harian.`,
    tips: ['Termometer adalah alat ukur paling murah dan paling berguna untuk pemula.', 'Lihat grafik suhu di menu Kualitas Air untuk melihat pola harian dan musiman.'],
    note: NOTE,
  },
  {
    id: 'ph-air',
    categoryId: c,
    title: 'Mengenal pH air',
    summary: 'pH menunjukkan tingkat asam-basa air. Panduan umum untuk lele sekitar 6,5–8,5. pH biasanya berubah antara pagi dan sore.',
    body: `pH adalah ukuran keasaman air dengan skala 0–14. pH 7 netral, di bawah 7 asam, di atas 7 basa.

## Rentang referensi
- Panduan umum budidaya: sekitar 6,5–8,5.
- RSNI3 6484.6 (bioflok): 6,5–8, dan menyebut pengapuran bila pH di bawah 6,5.
- Beberapa literatur menyebut lele masih dapat hidup di rentang yang lebih lebar, tetapi pertumbuhan terbaik pada rentang tengah.

## Mengapa pH berubah
- Fotosintesis plankton pada siang hari menaikkan pH; respirasi pada malam hari menurunkannya.
- Air hujan cenderung asam.
- Kolam beton baru cenderung basa (pH tinggi).
- Penumpukan bahan organik dapat menurunkan pH.

## Hubungan pH dan amonia
Pada pH tinggi, porsi amonia bebas (NH₃) yang beracun menjadi lebih besar. Karena itu pH dan amonia sebaiknya dibaca bersama.

## Tindakan awal yang aman
- Ukur ulang untuk memastikan.
- Bila pH rendah, pengapuran dengan kapur pertanian sering dilakukan; konsultasikan takaran ke penyuluh.
- Bila pH tinggi pada kolam beton baru, lakukan penggantian air sebagian dan bilas kolam.
- Hindari perubahan pH yang mendadak; lakukan koreksi bertahap.`,
    tips: ['Ukur pH pagi dan sore untuk mengetahui fluktuasi harian.', 'Kalibrasi pH meter secara berkala sesuai petunjuk alat.'],
    note: NOTE,
  },
  {
    id: 'oksigen-terlarut',
    categoryId: c,
    title: 'Oksigen terlarut (DO)',
    summary: 'Lele bisa mengambil udara dari permukaan, tetapi oksigen rendah tetap membuat ikan stres. Oksigen paling rendah biasanya menjelang subuh.',
    body: `Oksigen terlarut (dissolved oxygen/DO) adalah jumlah oksigen yang larut di dalam air, biasanya dinyatakan dalam mg/L.

## Rentang referensi
- Banyak literatur menyarankan DO tidak di bawah 3 mg/L (dikutip dari Stickney, 2005).
- RSNI3 6484.6 (bioflok) menyebut DO > 2 mg/L.

## Lele dan oksigen
Lele memiliki alat pernapasan tambahan sehingga bisa mengambil udara dari permukaan. Namun ikan yang terus-menerus "megap-megap" di permukaan sedang dalam kondisi tidak nyaman: makan lebih sedikit dan mudah stres.

## Kapan oksigen rendah
- Menjelang subuh, setelah semalaman plankton dan ikan menghabiskan oksigen.
- Saat cuaca mendung berhari-hari.
- Saat kepadatan tinggi dan banyak sisa pakan membusuk.
- Saat aerator mati.

## Tindakan awal
- Hidupkan atau tambah aerasi.
- Tambahkan air baru secara bertahap.
- Kurangi atau hentikan pakan sementara.
- Angkat sisa pakan dan kotoran.

## Mengukur
DO hanya bisa diketahui dengan alat ukur (DO meter atau test kit). Tanpa alat, amati perilaku ikan sebagai tanda awal, dan jangan menebak angka DO.`,
    tips: ['Bila hanya bisa mengamati, lihat kolam pada pagi hari: ikan yang banyak menggantung di permukaan adalah tanda peringatan.', 'Sistem padat tebar tinggi sebaiknya selalu memakai aerasi.'],
    note: NOTE,
  },
  {
    id: 'amonia-nitrit',
    categoryId: c,
    title: 'Amonia dan nitrit',
    summary: 'Amonia berasal dari kotoran ikan dan sisa pakan. Amonia dan nitrit yang tinggi beracun bagi ikan. Pahami jenis hasil pada alat uji Anda.',
    body: `Amonia dan nitrit adalah senyawa nitrogen yang menumpuk di kolam dari kotoran ikan dan sisa pakan.

## Amonia
- Terdapat dalam dua bentuk: amonia bebas (NH₃) yang beracun dan amonium (NH₄⁺) yang jauh kurang beracun. Gabungan keduanya disebut total amonia nitrogen (TAN).
- Porsi NH₃ meningkat pada pH dan suhu tinggi.
- Test kit di pasaran ada yang mengukur TAN, ada yang menghitung NH₃. Baca petunjuk alat Anda.

## Nitrit
Hasil peruraian amonia oleh bakteri. Nitrit mengganggu kemampuan darah ikan mengangkut oksigen. Literatur perikanan di Indonesia sering mengutip batas 0,06 mg/L.

## Rentang referensi di aplikasi
- Preset konvensional: amonia ≤ 0,1 mg/L (batas ketat untuk amonia bebas), nitrit ≤ 0,06 mg/L.
- Preset bioflok: TAN < 5 mg/L sesuai RSNI3 6484.6, karena sistem bioflok mengandalkan bakteri untuk mengolah amonia.
Anda dapat mengubah batas ini di Pengaturan sesuai alat uji dan sistem Anda.

## Penyebab kadar tinggi
- Pakan berlebih.
- Kepadatan terlalu tinggi.
- Penggantian air kurang.
- Lumpur dan kotoran menumpuk.

## Tindakan awal yang aman
- Kurangi atau hentikan pakan sementara.
- Ganti air sebagian secara bertahap.
- Buang lumpur/sisa pakan.
- Tambah aerasi.`,
    tips: ['Bila hasil uji tinggi, ukur ulang dan periksa tanggal kedaluwarsa test kit.', 'Catat jenis alat uji (TAN atau NH₃) di kolom catatan.'],
    note: NOTE,
  },
  {
    id: 'warna-bau-air',
    categoryId: c,
    title: 'Warna dan bau air',
    summary: 'Warna dan bau air memberi petunjuk awal kondisi kolam. Hijau muda atau kecoklatan cerah umumnya baik; hijau pekat, hitam, atau bau busuk perlu ditangani.',
    body: `Warna dan bau air adalah penilaian visual yang bisa dilakukan setiap hari tanpa alat.

## Membaca warna air
- **Hijau muda atau kecoklatan cerah**: umumnya menunjukkan plankton dalam jumlah wajar.
- **Jernih sekali**: plankton sedikit; tidak selalu buruk, tetapi ikan bisa lebih mudah stres karena terpapar cahaya.
- **Hijau pekat**: plankton berlebihan; berisiko oksigen anjlok pada malam/subuh.
- **Coklat keruh/berlumpur**: banyak partikel tanah atau sisa pakan; periksa dasar kolam.
- **Hitam/gelap**: penumpukan bahan organik yang membusuk.

## Membaca bau air
- **Bau normal/amis ringan**: wajar untuk kolam ikan.
- **Bau busuk atau menyengat**: tanda pembusukan sisa pakan, kotoran, atau ikan mati. Perlu tindakan.

## Keterbatasan
Warna dan bau adalah penilaian, bukan pengukuran. Gunakan sebagai tanda awal, lalu konfirmasi dengan pengukuran bila alat tersedia.

## Tindakan awal untuk air bermasalah
- Kurangi pakan.
- Buang sisa pakan dan kotoran.
- Ganti air sebagian secara bertahap.
- Tambah aerasi bila ada.`,
    tips: ['Foto warna air dan simpan di Jurnal untuk membandingkan perubahan dari waktu ke waktu.', 'Amati air pada pencahayaan yang sama (misalnya pagi hari).'],
  },
  {
    id: 'sirkulasi-aerasi',
    categoryId: c,
    title: 'Sirkulasi dan aerasi',
    summary: 'Aerasi menambah oksigen dan membantu mengaduk air. Wajib untuk sistem padat tebar tinggi, sangat membantu di sistem lain.',
    body: `Aerasi adalah proses menambahkan udara (oksigen) ke dalam air, misalnya dengan blower dan batu aerasi, kincir, atau pancuran air.

## Manfaat
- Menambah oksigen terlarut.
- Mengaduk air sehingga suhu dan oksigen lebih merata.
- Membantu penguapan gas beracun.
- Pada bioflok, menjaga flok tetap melayang.

## Jenis aerasi sederhana
- **Blower + selang + batu aerasi**: umum untuk kolam terpal dan bioflok.
- **Pancuran/air terjun kecil**: air yang dialirkan dari atas membawa udara masuk.
- **Kincir air**: untuk kolam besar.

## Hal yang perlu diperhatikan
- Hitung kebutuhan listrik dan biayanya; catat sebagai biaya operasional.
- Siapkan cadangan bila sistem bergantung penuh pada aerasi.
- Bersihkan batu aerasi berkala agar gelembung tetap halus.

## Sirkulasi air
Sirkulasi adalah pergerakan atau pergantian air. Sistem dengan sirkulasi (misalnya resirkulasi dengan filter) dapat mengurangi penumpukan limbah, tetapi membutuhkan desain dan biaya tambahan.`,
    tips: ['Periksa aerator setiap pagi dan sore.', 'Pasang aerasi di sisi kolam yang berlawanan dengan titik pemberian pakan agar pakan tidak terbawa arus.'],
  },
  {
    id: 'penggantian-air',
    categoryId: c,
    title: 'Penggantian air',
    summary: 'Ganti air sebagian secara bertahap untuk membuang limbah. Hindari mengganti seluruh air sekaligus karena ikan bisa stres.',
    body: `Penggantian air membuang sebagian limbah dan menambahkan air segar.

## Prinsip
- Ganti **sebagian** air, bukan seluruhnya, kecuali saat panen atau pembersihan total.
- Lakukan **bertahap** agar suhu dan kondisi air tidak berubah drastis.
- Buang air dari **bagian dasar** kolam, tempat kotoran dan sisa pakan mengendap.
- Gunakan air baru yang kualitasnya baik.

## Seberapa sering dan berapa banyak?
Tergantung sistem, kepadatan, dan kondisi air. Sistem tanpa aerasi dengan kepadatan tinggi butuh penggantian lebih sering. Pada bioflok, RSNI3 6484.6 menyebut penggantian air 15–20% bila volume flok melebihi 200 ml/L.

## Tanda perlu ganti air
- Air berbau busuk.
- Warna hijau pekat atau hitam.
- Banyak ikan menggantung di permukaan.
- Hasil uji amonia/nitrit di atas referensi.

## Hati-hati
- Air baru yang suhunya jauh berbeda bisa membuat ikan kaget.
- Air PDAM sebaiknya diendapkan dulu.`,
    tips: ['Buat aktivitas "Penggantian air" berulang di Kalender sesuai kebutuhan kolam Anda.', 'Catat persentase air yang diganti di kolom catatan aktivitas atau jurnal.'],
  },
  {
    id: 'lumpur-sisa-pakan',
    categoryId: c,
    title: 'Pengelolaan lumpur dan sisa pakan',
    summary: 'Lumpur dan sisa pakan yang menumpuk menjadi sumber amonia dan bau. Buang secara berkala dan cegah dengan takaran pakan yang tepat.',
    body: `Kotoran ikan dan sisa pakan mengendap menjadi lumpur di dasar kolam.

## Mengapa perlu dikelola
- Lumpur membusuk dan menghasilkan amonia serta gas berbau.
- Menghabiskan oksigen di dasar kolam.
- Menjadi tempat berkembangnya bibit penyakit.

## Cara mengelola
- **Siphon/buang dari dasar**: buka saluran dasar atau sedot lumpur secara berkala.
- **Desain kolam**: dasar miring ke arah saluran pembuangan memudahkan pembersihan.
- **Takaran pakan tepat**: cara paling murah mengurangi lumpur.
- **Antarsiklus**: keringkan dan bersihkan dasar kolam sebelum siklus baru.

## Memanfaatkan limbah
Air dan lumpur kolam lele kaya bahan organik dan dapat dimanfaatkan untuk menyiram atau memupuk tanaman. Pastikan tidak mencemari sumur atau saluran air warga.`,
    tips: ['Buat jadwal pembuangan lumpur rutin di Kalender.', 'Pakai sarung tangan saat membersihkan lumpur.'],
  },
];
