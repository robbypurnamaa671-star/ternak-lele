import type { EducationalArticle } from '../types';

const c = 'pengenalan';

export const ARTICLES_A: EducationalArticle[] = [
  {
    id: 'mengenal-lele',
    categoryId: c,
    title: 'Mengenal ikan lele',
    summary: 'Lele adalah ikan air tawar berkumis (genus Clarias) yang tahan banting, tumbuh cepat, dan bisa dibudidayakan di lahan sempit.',
    body: `Lele termasuk kelompok ikan berkumis (catfish) dari genus Clarias. Di Indonesia, lele menjadi salah satu ikan konsumsi air tawar paling populer karena harganya terjangkau, dagingnya disukai, dan budidayanya relatif mudah dipelajari.

## Ciri tubuh
- Tubuh memanjang, licin, dan tidak bersisik.
- Memiliki empat pasang sungut (kumis) di sekitar mulut untuk meraba dan mencari makan.
- Kepala pipih dan keras, dengan mulut lebar.
- Memiliki sirip dada yang dilengkapi patil (duri tajam). Hati-hati saat memegang lele.

## Alat pernapasan tambahan
Lele memiliki organ pernapasan tambahan (arborescent organ) di belakang insang. Organ ini memungkinkan lele mengambil udara langsung dari permukaan. Karena itu lele dapat bertahan di air dengan oksigen rendah yang tidak cocok bagi banyak ikan lain.

Meski begitu, kemampuan ini bukan alasan untuk mengabaikan kualitas air. Air yang buruk tetap membuat lele stres, nafsu makan turun, pertumbuhan lambat, dan lebih mudah sakit.

## Kebiasaan makan
Lele bersifat karnivora cenderung omnivora. Di alam, lele memakan serangga air, cacing, ikan kecil, dan sisa bahan organik. Dalam budidaya, lele umumnya diberi pakan pelet buatan pabrik yang kandungan gizinya sudah disesuaikan.`,
    tips: [
      'Pegang lele dari bagian belakang kepala dengan kain atau sarung tangan untuk menghindari patil.',
      'Jangan menjadikan daya tahan lele sebagai alasan untuk menunda perbaikan kualitas air.',
    ],
  },
  {
    id: 'karakteristik-perilaku',
    categoryId: c,
    title: 'Karakteristik dan perilaku ikan lele',
    summary: 'Lele aktif di malam hari, suka tempat gelap, dan bisa saling memangsa bila ukurannya tidak seragam.',
    body: `Memahami perilaku lele membantu Anda membaca kondisi kolam dari pengamatan sehari-hari.

## Aktif di malam hari (nokturnal)
Lele lebih aktif mencari makan saat suasana gelap atau redup. Karena itu banyak peternak memberikan porsi pakan sore atau malam hari. Pastikan tetap ada pakan pada pagi atau siang hari sesuai jadwal Anda.

## Menyukai tempat terlindung
Lele cenderung bersembunyi di bagian kolam yang teduh. Peneduh sebagian (misalnya atap atau tanaman di sisi kolam) membantu mengurangi panas berlebih pada siang hari.

## Kanibalisme
Lele dapat memangsa sesamanya, terutama bila:
- Ukuran ikan dalam satu kolam sangat tidak seragam.
- Pakan kurang atau jadwal pemberian tidak teratur.
- Kepadatan terlalu tinggi.

Sortir berkala dan pemberian pakan yang cukup adalah cara utama menekan kanibalisme.

## Tanda perilaku yang perlu diperhatikan
- Banyak ikan menggantung di permukaan dalam waktu lama: periksa oksigen dan kualitas air.
- Ikan berenang miring atau berputar: catat dan amati lebih lanjut.
- Nafsu makan turun mendadak: periksa suhu, kondisi air, dan perubahan cuaca.
- Ikan bergerombol di sudut atau melompat-lompat: bisa tanda air tidak nyaman.`,
    tips: ['Luangkan 5–10 menit setiap memberi pakan untuk mengamati perilaku ikan.', 'Catat perubahan perilaku di Jurnal agar mudah melihat pola.'],
  },
  {
    id: 'jenis-lele',
    categoryId: c,
    title: 'Jenis lele yang umum dibudidayakan di Indonesia',
    summary: 'Lele dumbo, sangkuriang, mutiara, dan lele lokal adalah jenis yang paling sering ditemui. Pilih benih dari sumber yang jelas.',
    body: `Beberapa jenis atau strain lele yang sering dibudidayakan di Indonesia:

## Lele dumbo
Lele hasil introduksi (Clarias gariepinus) yang populer sejak 1980-an. Tumbuh cepat dan tahan terhadap kondisi lingkungan yang beragam. Standar mutu benih dan produksinya diatur dalam SNI 6484 untuk ikan lele dumbo.

## Lele sangkuriang
Hasil perbaikan genetik lele dumbo oleh BBPBAT Sukabumi dan dirilis pada 2004. Banyak dipakai pembudidaya karena dikenal efisien dalam penggunaan pakan.

## Lele mutiara
Strain hasil pemuliaan Balai Penelitian Pemuliaan Ikan (BPPI) Sukamandi yang dirilis sekitar 2015, dengan keunggulan laju pertumbuhan.

## Lele lokal
Lele asli Indonesia (Clarias batrachus). Pertumbuhannya lebih lambat, tetapi sebagian konsumen menyukai rasanya.

## Jenis lain
Ada pula strain hasil pengembangan swasta (misalnya masamo) yang ketersediaannya berbeda di setiap daerah.

## Mana yang terbaik?
Tidak ada jenis yang selalu terbaik di semua kondisi. Hasil budidaya lebih banyak ditentukan oleh kualitas benih, pakan, kepadatan, dan pengelolaan air. Utamakan benih dari pembenih yang jelas asal-usulnya dan bisa ditanya riwayat induknya.`,
    tips: ['Tanyakan kepada pembenih jenis induk, umur benih, dan apakah benih sudah disortir.', 'Bandingkan hasil antarsiklus di aplikasi ini untuk menilai benih dari pemasok berbeda.'],
    note: 'Tahun rilis strain mengacu pada informasi publik balai perikanan terkait; keunggulan setiap strain dapat berbeda di lapangan.',
  },
  {
    id: 'potensi-usaha',
    categoryId: c,
    title: 'Potensi usaha budidaya lele',
    summary: 'Permintaan lele stabil, modal awal bisa dimulai kecil, dan siklus relatif singkat, tetapi keuntungan sangat bergantung pada efisiensi pakan dan harga jual.',
    body: `Lele adalah salah satu komoditas perikanan air tawar yang paling banyak dikonsumsi masyarakat Indonesia, mulai dari warung pecel lele hingga industri olahan.

## Mengapa lele menarik
- Permintaan pasar relatif stabil sepanjang tahun.
- Bisa dimulai di lahan sempit dengan kolam terpal atau wadah kecil.
- Lama pemeliharaan relatif singkat. Panduan BPTP Kalimantan Selatan (2012) menyebut lele dapat mencapai 100–300 g per ekor setelah 2–3 bulan pemeliharaan, tergantung ukuran benih dan pengelolaan.
- Teknologi dan informasi budidaya mudah didapat dari penyuluh dan komunitas.

## Hal yang menentukan keuntungan
- **Biaya pakan**: biasanya porsi biaya terbesar dalam budidaya. Efisiensi pakan (FCR) sangat menentukan.
- **Tingkat kelangsungan hidup (SR)**: kematian tinggi langsung memotong hasil panen.
- **Harga jual**: bisa berubah menurut musim, daerah, dan ukuran ikan.
- **Kepastian pembeli**: tanpa pembeli yang jelas, ikan bisa terlambat dipanen dan biaya pakan membengkak.

## Mulai dengan realistis
Mulailah dari skala yang bisa Anda kelola dan catat semua biaya. Gunakan Kalkulator Keuntungan di aplikasi ini untuk melihat harga impas sebelum menebar benih.`,
    tips: ['Cari calon pembeli sebelum menebar benih, bukan setelah ikan siap panen.', 'Catat semua biaya sejak hari pertama agar laba-rugi tidak menyesatkan.'],
  },
  {
    id: 'kelebihan-risiko',
    categoryId: c,
    title: 'Kelebihan dan risiko usaha ternak lele',
    summary: 'Lele mudah dipelihara, tetapi tetap ada risiko kematian massal, harga jatuh, dan biaya pakan yang membengkak.',
    body: `Setiap usaha punya peluang dan risiko. Kenali keduanya sebelum memulai.

## Kelebihan
- Lele relatif tahan terhadap kondisi air yang kurang ideal dibanding banyak ikan lain.
- Bisa dibudidayakan dengan berbagai jenis kolam sesuai modal.
- Perputaran modal relatif cepat.
- Pasar luas, dari konsumen rumah tangga hingga rumah makan.

## Risiko utama
- **Kematian massal** akibat kualitas air memburuk, perubahan cuaca ekstrem, atau penyakit.
- **Pertumbuhan tidak merata** yang memicu kanibalisme dan menurunkan hasil.
- **Harga pakan naik** sementara harga jual tetap atau turun.
- **Harga jual jatuh** saat panen raya atau pasokan berlebih di daerah Anda.
- **Pencurian, banjir, atau kebocoran kolam**.
- **Gangguan listrik** pada sistem yang bergantung pada aerasi (misalnya bioflok).

## Cara mengelola risiko
- Mulai dari skala kecil sambil belajar.
- Pantau kualitas air dan perilaku ikan setiap hari.
- Jangan menebar melebihi kemampuan Anda mengelola air.
- Siapkan dana cadangan untuk pakan sampai panen.
- Bangun hubungan dengan lebih dari satu pembeli.`,
    tips: ['Hitung skenario terburuk (misalnya SR 60%) di Kalkulator Estimasi Panen sebelum memulai.', 'Siapkan genset atau aerator cadangan bila memakai sistem padat tebar tinggi.'],
  },
  {
    id: 'siklus-hidup',
    categoryId: c,
    title: 'Mengenal siklus hidup ikan lele',
    summary: 'Siklus hidup lele berjalan dari telur, larva, benih, ikan konsumsi, hingga indukan. Usaha pembesaran fokus dari benih ke ukuran konsumsi.',
    body: `Memahami siklus hidup membantu Anda memilih jenis usaha: pembenihan atau pembesaran.

## Tahapan
1. **Telur**: dihasilkan induk betina dan dibuahi induk jantan. Telur menetas dalam hitungan hari, tergantung suhu air.
2. **Larva**: baru menetas dan masih memakan cadangan kuning telur, lalu mulai memakan pakan alami berukuran sangat kecil.
3. **Benih**: ikan kecil yang dijual menurut ukuran panjang (misalnya 5–7 cm atau 7–9 cm).
4. **Pembesaran**: benih dipelihara sampai ukuran konsumsi, umumnya beberapa bulan.
5. **Indukan**: ikan dewasa yang dipilih dan dipelihara khusus untuk pemijahan.

## Segmen usaha
- **Pembenihan**: memijahkan induk dan menjual benih. Butuh keterampilan teknis dan kontrol kualitas air yang lebih ketat.
- **Pendederan**: membesarkan benih kecil menjadi benih ukuran tebar.
- **Pembesaran**: membesarkan benih menjadi ikan konsumsi. Paling banyak dilakukan pemula dan menjadi fokus aplikasi ini.

## Ukuran benih untuk pembesaran
Rancangan SNI produksi lele sistem bioflok (RSNI3 6484.6) menyebut benih untuk pembesaran memiliki panjang minimal 5 cm. Benih yang lebih besar biasanya lebih tahan, tetapi harganya lebih mahal.`,
    tips: ['Pemula sebaiknya memulai dari usaha pembesaran sebelum mencoba pembenihan.', 'Catat ukuran benih saat membuat siklus untuk membandingkan hasil antarsiklus.'],
  },
];
