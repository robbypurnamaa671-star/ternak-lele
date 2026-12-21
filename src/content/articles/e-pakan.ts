import type { EducationalArticle } from '../types';

const c = 'pakan';

export const ARTICLES_E: EducationalArticle[] = [
  {
    id: 'jenis-pakan',
    categoryId: c,
    title: 'Jenis pakan lele',
    summary: 'Pakan utama budidaya lele adalah pelet pabrik. Pakan alami dan tambahan bisa membantu, tetapi perlu hati-hati agar air tidak kotor.',
    body: `Pakan menentukan pertumbuhan dan merupakan biaya terbesar dalam budidaya lele.

## Pelet buatan pabrik
- **Pelet apung**: mengapung sehingga mudah melihat apakah pakan dimakan. Paling banyak dipakai.
- **Pelet tenggelam**: cepat tenggelam; sulit memantau sisa pakan.
- **Pakan remah/tepung**: untuk benih yang sangat kecil.

Pelet pabrik memiliki komposisi gizi yang tertera pada label, sehingga takaran lebih mudah diatur.

## Pakan alami dan tambahan
Sebagian peternak memakai pakan tambahan seperti maggot (larva BSF), cacing, atau azolla untuk menekan biaya. Hal yang perlu diperhatikan:
- Kandungan gizinya bervariasi.
- Pakan tambahan yang tidak habis dimakan cepat membusuk dan mengotori air.
- Hindari bangkai atau sisa makanan basi yang dapat membawa penyakit.

## Pakan buatan sendiri
Membuat pelet sendiri dapat menekan biaya, tetapi butuh bahan baku yang konsisten dan pengetahuan formulasi agar kebutuhan protein terpenuhi.

Di aplikasi ini, Anda bisa menyimpan daftar jenis pakan beserta harga per kg di menu Pakan.`,
    tips: ['Simpan pakan di wadah tertutup, kering, dan terangkat dari lantai agar tidak berjamur.', 'Jangan memberi pakan yang sudah berbau apek atau berjamur.'],
  },
  {
    id: 'protein-pakan',
    categoryId: c,
    title: 'Mengenal kandungan protein pakan',
    summary: 'Protein penting untuk pertumbuhan. Ikan kecil umumnya membutuhkan pakan dengan protein lebih tinggi daripada ikan besar. Baca label kemasan.',
    body: `Protein adalah zat gizi utama untuk membentuk daging ikan.

## Membaca label
Kemasan pelet umumnya mencantumkan kadar protein, lemak, serat, abu, dan kadar air. Bandingkan beberapa merek berdasarkan label, bukan hanya harga per karung.

## Kebutuhan berubah menurut ukuran
Secara umum, benih kecil membutuhkan pakan dengan kadar protein lebih tinggi, sedangkan ikan pembesaran dapat diberi pakan dengan kadar protein sedikit lebih rendah. Produsen pakan biasanya membuat seri pakan berbeda untuk tiap fase (starter, grower, finisher) lengkap dengan ukuran butirannya.

## Protein lebih tinggi selalu lebih baik?
Tidak selalu. Pakan berprotein tinggi lebih mahal. Yang penting adalah kesesuaian dengan fase pertumbuhan dan efisiensi (FCR). Pakan murah yang membuat FCR tinggi bisa justru lebih mahal secara total.

## Catat dan bandingkan
Catat jenis dan merek pakan setiap pemberian. Setelah beberapa siklus, bandingkan FCR dan pertumbuhan untuk menilai pakan mana yang paling efisien di kolam Anda.`,
    tips: ['Ikuti seri pakan yang dianjurkan produsen sesuai ukuran ikan.', 'Ganti jenis pakan secara bertahap (campur beberapa hari), bukan mendadak.'],
  },
  {
    id: 'ukuran-pelet',
    categoryId: c,
    title: 'Memilih ukuran pelet',
    summary: 'Ukuran pelet harus sesuai dengan bukaan mulut ikan. Pelet terlalu besar tidak termakan, terlalu kecil membuang energi ikan.',
    body: `Ukuran butiran pelet perlu menyesuaikan ukuran ikan.

## Prinsip
- Pelet harus mudah masuk ke mulut ikan.
- Pelet yang terlalu besar tidak termakan dan mengotori air.
- Pelet yang terlalu kecil membuat ikan harus makan lebih banyak kali dan sebagian pakan tidak terlihat.

## Cara praktis
- Ikuti panduan produsen; seri pakan biasanya diberi kode ukuran butir (misalnya dalam milimeter).
- Saat ukuran ikan dalam kolam beragam, pilih ukuran pelet yang bisa dimakan ikan yang lebih kecil, atau lakukan sortir.
- Ganti ukuran pelet bertahap dengan mencampur ukuran lama dan baru beberapa hari.

## Tanda ukuran tidak cocok
- Banyak pelet tersisa padahal ikan terlihat lapar.
- Ikan memuntahkan pelet.
- Pertumbuhan ikan kecil tertinggal jauh.

Catat ukuran pelet di setiap catatan pemberian pakan agar riwayat penggantian pakan terlihat jelas.`,
    tips: ['Lakukan sampling sebelum mengganti ukuran pelet.', 'Sortir ikan bila ukuran dalam satu kolam sudah terlalu beragam untuk satu ukuran pelet.'],
  },
  {
    id: 'frekuensi-pakan',
    categoryId: c,
    title: 'Frekuensi pemberian pakan',
    summary: 'Pakan harian biasanya dibagi 2–3 kali atau lebih. Jadwal yang teratur membantu pertumbuhan dan mengurangi kanibalisme.',
    body: `Frekuensi adalah berapa kali pakan diberikan dalam sehari.

## Rujukan
- Panduan BPTP Kalimantan Selatan menyebut pemberian pelet sekitar 5% bobot badan per hari yang dibagi tiga kali sehari.
- RSNI3 6484.6 menyebut pada minggu pertama pemberian pakan dua kali sehari.

## Prinsip umum
- Ikan kecil umumnya diberi pakan lebih sering dengan porsi lebih kecil.
- Jadwal yang konsisten (jam yang sama setiap hari) membantu ikan terbiasa dan memudahkan Anda mengamati nafsu makan.
- Lele aktif pada malam hari; porsi sore/malam sering dimakan dengan lahap.

## Menyesuaikan dengan kondisi
- Kurangi pakan saat suhu rendah, cuaca mendung panjang, atau air sedang bermasalah. RSNI3 6484.6 menyebut pakan dikurangi menjadi ±80% bila suhu di bawah 24 °C.
- Hentikan atau kurangi pakan bila banyak ikan tidak mau makan, lalu periksa penyebabnya.

## Pengingat
Buat aktivitas "Pemberian pakan" berulang setiap hari di Kalender dengan pengingat agar jadwal tetap teratur.`,
    tips: ['Beri pakan di titik yang sama setiap hari untuk memudahkan pengamatan.', 'Catat jam pemberian pakan agar mudah melihat pola nafsu makan.'],
  },
  {
    id: 'menghitung-pakan',
    categoryId: c,
    title: 'Menghitung kebutuhan pakan',
    summary: 'Pakan harian = biomassa × persentase pakan. Biomassa = jumlah ikan × berat rata-rata. Persentase disesuaikan ukuran ikan dan kondisi.',
    body: `Menghitung pakan berdasarkan biomassa membantu menghindari pakan kurang atau berlebih.

## Rumus
1. Biomassa (kg) = jumlah ikan × berat rata-rata (g) ÷ 1000
2. Pakan per hari (kg) = biomassa × persentase pakan ÷ 100
3. Pakan per pemberian = pakan per hari ÷ frekuensi

Contoh: 1.000 ekor dengan berat rata-rata 50 g → biomassa 50 kg. Dengan persentase 3%, pakan per hari 1,5 kg. Bila diberikan 3 kali, masing-masing 0,5 kg.

## Persentase pakan berdasarkan bobot ikan
RSNI3 6484.6 (sistem bioflok) memberikan rasio berikut:
- 2–5 g: 5%
- 6–10 g: 4%
- 11–35 g: 3%
- 36–50 g: 2,5%
- 51–70 g: 2,2%
- di atas 71 g: 2%

Rasio ini adalah panduan dari satu sumber. Kebutuhan nyata dapat berbeda menurut jenis pakan, suhu, dan kondisi ikan.

## Pentingnya sampling
Berat rata-rata diperoleh dari sampling. Tanpa sampling rutin, perhitungan pakan hanya tebakan. Lakukan sampling berkala dan perbarui perhitungan.

Gunakan Kalkulator Kebutuhan Pakan; persentase bisa Anda ubah sesuai kondisi.`,
    tips: ['Perbarui perhitungan pakan setiap selesai sampling.', 'Perhatikan respons makan: bila pakan tersisa, kurangi meski perhitungan menyebut lebih.'],
    note: 'Rasio pakan mengacu pada RSNI3 6484.6. Anggap sebagai titik awal, bukan aturan tetap.',
  },
  {
    id: 'teknik-pemberian-pakan',
    categoryId: c,
    title: 'Teknik pemberian pakan',
    summary: 'Tebar pakan sedikit demi sedikit, amati respons ikan, dan berhenti ketika nafsu makan mulai berkurang.',
    body: `Cara memberikan pakan sama pentingnya dengan jumlahnya.

## Langkah
1. Siapkan takaran sesuai perhitungan.
2. Tebar sedikit demi sedikit di beberapa titik, bukan sekaligus.
3. Amati: bila ikan menyambar dengan cepat, lanjutkan.
4. Bila respons melambat dan pelet mulai mengambang lama, berhenti meskipun takaran belum habis.
5. Catat jumlah yang benar-benar diberikan.

## Metode yang dikenal peternak
- **Sekenyangnya (ad satiation)**: memberi sampai ikan tidak lagi menyambar. Perlu pengamatan agar tidak berlebih.
- **Berdasarkan persentase biomassa**: lebih terukur dan mudah direncanakan biayanya.

Banyak peternak menggabungkan keduanya: memakai perhitungan sebagai patokan, lalu menyesuaikan dengan respons ikan.

## Hindari
- Menuang pakan sekaligus dalam jumlah besar.
- Memberi pakan saat air sedang bermasalah (bau busuk, ikan menggantung).
- Memberi pakan tepat sebelum panen atau pengangkutan.`,
    tips: ['Gunakan pelet apung agar sisa pakan mudah terlihat.', 'Pakan yang tidak habis dalam beberapa menit sebaiknya diangkat dan takaran berikutnya dikurangi.'],
  },
  {
    id: 'pakan-berlebihan',
    categoryId: c,
    title: 'Menghindari pemberian pakan berlebihan',
    summary: 'Pakan berlebih tidak membuat ikan lebih cepat besar. Sisa pakan membusuk, menaikkan amonia, dan memboroskan biaya.',
    body: `Memberi pakan lebih banyak tidak selalu berarti ikan tumbuh lebih cepat.

## Dampak pakan berlebih
- Sisa pakan membusuk di dasar kolam.
- Amonia dan nitrit naik sehingga air beracun bagi ikan.
- Air keruh dan berbau.
- Nafsu makan turun dan risiko penyakit meningkat.
- FCR memburuk: lebih banyak pakan untuk hasil yang sama.

## Tanda pakan berlebih
- Pelet mengapung lama tidak dimakan.
- Lapisan sisa pakan di dasar atau sudut kolam.
- Air cepat berbau dan berbusa.

## Cara mencegah
- Hitung pakan berdasarkan biomassa hasil sampling.
- Tebar pakan sedikit demi sedikit.
- Kurangi pakan saat cuaca dingin, hujan panjang, atau air bermasalah.
- Bandingkan total pakan dengan pertambahan berat (FCR) secara berkala.`,
    tips: ['Lihat grafik pakan harian di menu Pakan: lonjakan tanpa alasan bisa menandakan pemborosan.', 'Bila ragu, lebih baik sedikit kurang daripada berlebih.'],
  },
  {
    id: 'mengenal-fcr',
    categoryId: c,
    title: 'Mengenal FCR (Feed Conversion Ratio)',
    summary: 'FCR adalah jumlah pakan (kg) untuk menghasilkan 1 kg pertambahan berat ikan. Makin kecil FCR, makin efisien.',
    body: `FCR (Feed Conversion Ratio) atau rasio konversi pakan menunjukkan seberapa efisien pakan diubah menjadi daging ikan.

## Rumus
FCR = total pakan yang diberikan (kg) ÷ pertambahan biomassa ikan (kg)

Pertambahan biomassa = biomassa akhir (termasuk yang sudah dipanen) − biomassa awal (saat tebar).

Contoh: total pakan 180 kg, biomassa awal 10 kg, biomassa akhir 160 kg. Pertambahan = 150 kg, FCR = 180 ÷ 150 = 1,2. Artinya, setiap 1 kg daging membutuhkan 1,2 kg pakan.

## Berapa FCR yang baik?
Nilainya bervariasi menurut sistem, jenis pakan, dan pengelolaan. Sebagai gambaran, sebuah studi kasus budidaya lele bioflok yang dimuat di jurnal Balitbang KKP menargetkan FCR 1 dan mengutip rata-rata FCR budidaya konvensional sekitar 1,1. Bandingkan FCR antarsiklus di kolam Anda sendiri sebagai patokan yang paling relevan.

## Penyebab FCR tinggi
- Pakan berlebih atau terbuang.
- Kualitas air buruk sehingga ikan tidak makan optimal.
- Kematian tinggi (pakan sudah dimakan ikan yang kemudian mati).
- Kanibalisme dan ukuran tidak seragam.
- Pakan dengan kualitas tidak sesuai.

## FCR di aplikasi ini
FCR dihitung otomatis per siklus dari catatan pakan, sampling, dan panen. Hasilnya adalah estimasi, karena biomassa saat ini diperkirakan dari sampling dan populasi tercatat.`,
    tips: ['Isi berat rata-rata benih saat membuat siklus agar FCR lebih akurat.', 'Catat semua pemberian pakan, termasuk pakan tambahan.'],
  },
  {
    id: 'efisiensi-pakan',
    categoryId: c,
    title: 'Strategi efisiensi biaya pakan',
    summary: 'Efisiensi pakan dicapai dengan takaran tepat, kualitas air baik, sortir rutin, dan pencatatan, bukan sekadar membeli pakan termurah.',
    body: `Pakan biasanya merupakan komponen biaya terbesar. Penghematan kecil per kg berdampak besar pada keuntungan.

## Strategi yang terbukti masuk akal
- **Takaran berdasarkan sampling**: hindari menebak.
- **Jaga kualitas air**: ikan di air yang baik makan lebih efisien.
- **Sortir rutin**: ukuran seragam mengurangi kanibalisme dan pakan terbuang.
- **Simpan pakan dengan benar**: pakan lembap atau berjamur menurunkan mutu dan bisa berbahaya.
- **Beli dalam jumlah wajar**: jangan menimbun terlalu lama hingga mendekati kedaluwarsa.
- **Bandingkan merek berdasarkan FCR**, bukan hanya harga per karung.
- **Pakan tambahan** seperti maggot dapat membantu bila tersedia murah dan diberikan dengan takaran wajar.

## Hitung biaya pakan per kg ikan
Biaya pakan per kg ikan = FCR × harga pakan per kg.
Contoh: FCR 1,2 dan harga pakan Rp12.000/kg → Rp14.400 untuk setiap kg ikan. Bandingkan dengan harga jual untuk melihat ruang keuntungan.

## Hindari jalan pintas
Mengurangi pakan secara drastis untuk menghemat biaya justru memperlambat pertumbuhan, memicu kanibalisme, dan memperpanjang masa pemeliharaan.`,
    tips: ['Isi harga per kg pada daftar jenis pakan agar estimasi biaya pakan terpakai muncul otomatis.', 'Evaluasi biaya pakan per kg ikan di akhir setiap siklus.'],
  },
];
