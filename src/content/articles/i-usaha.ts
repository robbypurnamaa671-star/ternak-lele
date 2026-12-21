import type { EducationalArticle } from '../types';

const c = 'usaha';

export const ARTICLES_I: EducationalArticle[] = [
  {
    id: 'modal-terbatas',
    categoryId: c,
    title: 'Memulai usaha dengan modal terbatas',
    summary: 'Mulai dari kolam terpal kecil, beli peralatan seperlunya, siapkan dana pakan sampai panen, dan catat semua biaya.',
    body: `Usaha lele bisa dimulai dengan modal kecil asalkan terencana.

## Prinsip
- **Mulai kecil**: satu atau dua kolam terpal.
- **Prioritaskan yang penting**: benih berkualitas dan pakan cukup lebih penting daripada peralatan mahal.
- **Siapkan dana pakan sampai panen**: kehabisan dana di tengah siklus adalah penyebab kegagalan yang umum.
- **Catat semua biaya** sejak hari pertama.

## Contoh komponen modal
- Investasi awal: terpal, rangka, saluran air, serokan, ember, timbangan.
- Operasional per siklus: benih, pakan, listrik/air, transportasi.

## Hitung sebelum mulai
1. Hitung volume kolam (Kalkulator Volume).
2. Tentukan jumlah benih (Kalkulator Kebutuhan Benih).
3. Perkirakan hasil panen dengan SR yang realistis (Kalkulator Estimasi Panen).
4. Hitung modal awal (Kalkulator Modal Awal).
5. Hitung keuntungan dan harga impas (Kalkulator Keuntungan).

## Kembangkan dari keuntungan
Setelah satu-dua siklus berhasil, gunakan sebagian keuntungan untuk menambah kolam secara bertahap.`,
    tips: ['Siapkan dana cadangan untuk kejadian tak terduga.', 'Hindari berutang besar untuk siklus pertama.'],
  },
  {
    id: 'biaya-produksi',
    categoryId: c,
    title: 'Menghitung biaya produksi',
    summary: 'Pisahkan biaya investasi (dipakai berkali-kali) dari biaya operasional (habis dalam satu siklus) agar perhitungan keuntungan tidak menyesatkan.',
    body: `Biaya produksi yang dihitung dengan benar adalah dasar menentukan harga jual dan menilai keuntungan.

## Dua jenis biaya
- **Biaya investasi**: kolam, terpal, pompa, aerator, timbangan. Dipakai untuk banyak siklus.
- **Biaya operasional**: benih, pakan, listrik, air, obat/perawatan, tenaga kerja, transportasi. Habis dalam satu siklus.

## Mengapa harus dipisah
Bila seluruh biaya pembuatan kolam dibebankan ke siklus pertama, siklus itu tampak rugi padahal kolam masih dipakai bertahun-tahun. Sebaliknya, bila biaya investasi diabaikan, keuntungan tampak lebih besar dari kenyataan.

## Penyusutan sederhana
Cara sederhana: bagi biaya investasi dengan perkiraan jumlah siklus selama umur pakai. Contoh: terpal Rp1.200.000 yang diperkirakan dipakai 6 siklus → beban Rp200.000 per siklus.

## Biaya produksi per kg
Biaya produksi per kg = total biaya siklus ÷ total berat panen (kg).
Ini adalah harga impas: harga jual di bawah angka ini berarti rugi.

## Di aplikasi ini
Saat mencatat pengeluaran, pilih "Investasi awal" atau "Operasional". Laporan per siklus menampilkan keduanya secara terpisah.`,
    tips: ['Jangan lupakan biaya kecil seperti listrik dan transportasi.', 'Hitung juga nilai waktu kerja Anda bila ingin menilai kelayakan usaha secara jujur.'],
  },
  {
    id: 'harga-jual',
    categoryId: c,
    title: 'Menentukan harga jual',
    summary: 'Harga jual dipengaruhi pasar, ukuran, dan pembeli. Ketahui harga impas Anda agar bisa menilai tawaran pembeli.',
    body: `Peternak sering tidak sepenuhnya menentukan harga; pasar ikut menentukan. Namun Anda tetap perlu tahu batas aman.

## Faktor yang memengaruhi harga
- Harga pasar setempat dan musim.
- Ukuran ikan (ekor per kg) yang diminta.
- Jenis pembeli: pengepul biasanya membeli lebih murah tetapi dalam jumlah besar; konsumen langsung bisa membayar lebih tinggi tetapi jumlah kecil.
- Kondisi ikan (hidup atau segar).
- Biaya transportasi siapa yang menanggung.

## Langkah praktis
1. Hitung harga impas per kg dari biaya produksi.
2. Cari tahu harga di beberapa pembeli/pasar.
3. Tentukan harga minimum yang masih memberi keuntungan.
4. Sepakati harga sebelum panen.

## Contoh
Biaya produksi Rp3.200.000 dengan panen 200 kg → harga impas Rp16.000/kg. Bila pembeli menawar Rp20.000/kg, keuntungan kotor Rp4.000/kg atau margin 20%.

Gunakan Kalkulator Keuntungan untuk menghitung dengan angka Anda sendiri.`,
    tips: ['Pantau harga pasar secara berkala dan catat di Jurnal.', 'Jangan langsung menerima tawaran pertama bila masih di atas harga impas.'],
  },
  {
    id: 'mencari-pembeli',
    categoryId: c,
    title: 'Mencari pembeli',
    summary: 'Cari pembeli sebelum menebar benih. Kombinasikan beberapa saluran penjualan agar tidak bergantung pada satu pembeli.',
    body: `Pembeli yang jelas mengurangi risiko ikan terlambat dijual.

## Saluran pembeli
- Pengepul/bandar ikan.
- Pasar tradisional.
- Warung pecel lele dan rumah makan.
- Usaha olahan (abon, keripik kulit, nugget).
- Konsumen langsung, tetangga, dan komunitas.
- Penjualan daring melalui media sosial atau grup lokal.

## Membangun kepercayaan
- Penuhi janji jumlah dan waktu.
- Jaga kualitas dan ukuran sesuai pesanan.
- Komunikasikan bila ada perubahan jadwal panen.

## Catat pembeli
Isi nama pembeli di setiap catatan panen. Riwayat ini membantu Anda melihat pembeli mana yang paling sering dan paling menguntungkan.`,
    tips: ['Hubungi pembeli setidaknya dua minggu sebelum panen.', 'Bergabung dengan kelompok pembudidaya ikan (pokdakan) setempat untuk informasi pasar.'],
  },
  {
    id: 'saluran-penjualan',
    categoryId: c,
    title: 'Menjual lele ke pasar, warung, restoran, dan pengepul',
    summary: 'Setiap saluran punya kelebihan dan tuntutan berbeda: harga, jumlah, ukuran, dan cara pembayaran.',
    body: `Pahami karakter setiap pembeli agar penjualan berjalan lancar.

## Pengepul
- Membeli dalam jumlah besar, sering langsung di kolam.
- Harga biasanya lebih rendah, tetapi praktis.
- Sepakati cara timbang dan pembayaran.

## Pasar tradisional
- Harga bisa lebih baik, tetapi Anda perlu mengangkut dan mungkin menjual sendiri atau melalui pedagang.

## Warung dan restoran
- Membutuhkan pasokan rutin dengan ukuran konsisten (sering 7–10 ekor/kg, tergantung menu).
- Cocok untuk panen bertahap.
- Bisa memberi harga lebih stabil bila ada kesepakatan langganan.

## Konsumen langsung
- Harga per kg paling tinggi, tetapi jumlah kecil dan butuh waktu melayani.

## Tips negosiasi
- Ketahui harga impas Anda.
- Tawarkan pasokan rutin sebagai nilai tambah.
- Buat kesepakatan tertulis sederhana untuk pesanan besar.`,
    tips: ['Kombinasikan pengepul (jumlah besar) dengan warung/konsumen (harga lebih baik).', 'Catat harga per pembeli untuk dibandingkan antarsiklus.'],
  },
  {
    id: 'mengembangkan-kapasitas',
    categoryId: c,
    title: 'Mengembangkan kapasitas kolam',
    summary: 'Tambah kapasitas secara bertahap berdasarkan data siklus sebelumnya: SR, FCR, keuntungan, dan kepastian pembeli.',
    body: `Mengembangkan usaha sebaiknya didasarkan pada data, bukan hanya semangat.

## Indikator siap berkembang
- SR dan FCR stabil dalam beberapa siklus.
- Usaha menghasilkan keuntungan yang tercatat jelas.
- Pembeli bersedia menyerap tambahan hasil.
- Waktu dan tenaga Anda masih cukup, atau ada tenaga kerja tambahan.

## Pilihan pengembangan
- **Menambah jumlah kolam**: risiko terbagi, sortir lebih mudah.
- **Memperbaiki sistem**: menambah aerasi atau filter agar kolam bisa lebih produktif.
- **Mengatur jadwal tebar bergiliran**: panen bisa rutin setiap beberapa minggu sehingga arus kas lebih stabil.
- **Menambah segmen**: pendederan atau olahan.

## Perhatikan
- Modal kerja (pakan) bertambah sebanding jumlah ikan.
- Kebutuhan air dan listrik meningkat.
- Ketersediaan benih berkualitas.

Gunakan halaman Statistik di Profil dan laporan per siklus untuk menilai perkembangan usaha Anda.`,
    tips: ['Naikkan kapasitas bertahap, misalnya 25–50% per langkah.', 'Tebar bergiliran agar panen dan pemasukan lebih rutin.'],
  },
  {
    id: 'risiko-kerugian',
    categoryId: c,
    title: 'Mengelola risiko kerugian',
    summary: 'Kerugian bisa ditekan dengan pemantauan harian, pencatatan, diversifikasi pembeli, dana cadangan, dan tidak menebar melebihi kemampuan.',
    body: `Risiko tidak bisa dihilangkan, tetapi bisa dikelola.

## Sumber kerugian umum
- Kematian massal karena air memburuk atau listrik padam.
- Pertumbuhan lambat dan FCR tinggi.
- Harga jual turun atau pembeli batal.
- Kebocoran kolam, banjir, atau pencurian.

## Strategi
- **Pantau setiap hari**: perilaku ikan, nafsu makan, kondisi air.
- **Catat semuanya**: data membantu menemukan masalah lebih awal.
- **Jangan terlalu padat**: kepadatan berlebih memperbesar risiko.
- **Siapkan cadangan**: dana untuk pakan, aerator/genset cadangan.
- **Diversifikasi pembeli**.
- **Bagi risiko**: beberapa kolam kecil lebih aman dari satu kolam besar.
- **Belajar dari siklus sebelumnya**: bandingkan laporan antarsiklus.

## Saat masalah terjadi
1. Tenang dan catat apa yang terjadi.
2. Ambil langkah awal yang aman (kurangi pakan, perbaiki air).
3. Hubungi penyuluh perikanan bila masalah serius.
4. Evaluasi penyebab setelah situasi terkendali.`,
    tips: ['Gunakan Pustaka Masalah & Solusi sebagai panduan langkah awal.', 'Jangan menghabiskan seluruh modal di satu siklus.'],
  },
];
