# Ternak Lele: Tutorial & Manajemen

Aplikasi Android offline untuk belajar budidaya lele dan mencatat seluruh kegiatan kolam, dari persiapan sampai panen dan keuangan.

- **Nama aplikasi:** Ternak Lele
- **Package ID:** `com.ternaklele.manajemen`
- **Teknologi:** React 19 + TypeScript, Vite, Capacitor 9 (Android), Dexie (IndexedDB), Chart.js, Lucide
- **Sepenuhnya offline.** Tanpa akun, backend, Firebase/Supabase, API berbayar, AI eksternal, iklan, analitik, atau pelacakan. Semua data tersimpan di ponsel.

---

## 1. Kebutuhan

| Alat | Versi |
| --- | --- |
| Node.js | **24 atau lebih baru** (CLI Capacitor 9 menolak versi lama) |
| Android Studio | Rilis stabil terbaru (dengan Android SDK Platform 37) |
| JDK | 21 (JDK bawaan Android Studio sudah cukup) |

## 2. Persiapan pertama

```bash
npm install          # pasang dependensi
npm run dev          # opsional: coba di browser http://localhost:5173
npm test             # 29 unit test (rumus kalkulator, alur data, backup/restore)
npm run typecheck    # pemeriksaan TypeScript
npm run build        # build web ke dist/
```

## 3. Menjalankan di Android

```bash
npm run cap:sync     # build web lalu salin ke folder android/
npm run cap:open     # buka folder android/ di Android Studio
```

Di Android Studio tunggu Gradle sync selesai, pilih perangkat/emulator, lalu tekan **Run ▶**.

> Jalankan `npm run cap:sync` lagi setiap kali mengubah kode di `src/` sebelum build di Android Studio.

## 4. Build APK debug

Android Studio: **Build → Generate App Bundles or APKs → Generate APKs**.

Atau lewat terminal:

```bash
npm run cap:sync
cd android
./gradlew assembleDebug          # Windows: gradlew.bat assembleDebug
```

Hasil: `android/app/build/outputs/apk/debug/app-debug.apk`. Salin ke ponsel lalu pasang (izinkan "pasang aplikasi tidak dikenal" untuk pengelola file).

## 5. Membuat kunci tanda tangan rilis (sekali saja)

```bash
keytool -genkeypair -v -keystore ternak-lele-release.jks -alias ternaklele \
  -keyalg RSA -keysize 2048 -validity 10000
```

Simpan file `.jks` dan kata sandinya dengan aman: kunci yang **sama** diperlukan untuk setiap pembaruan aplikasi.

Salin `android/keystore.properties.example` menjadi `android/keystore.properties` lalu isi. Kedua file tidak ikut ke git. Jalur `storeFile` relatif terhadap folder `android/` (contoh mengarah ke folder proyek).

## 6. Build APK / AAB rilis

```bash
npm run cap:sync
cd android
./gradlew assembleRelease        # APK: android/app/build/outputs/apk/release/
./gradlew bundleRelease          # AAB untuk Google Play: android/app/build/outputs/bundle/release/
```

APK ditandatangani bila `keystore.properties` ada; bila tidak, hasilnya `app-release-unsigned.apk`. Naikkan `versionCode` dan `versionName` di `android/app/build.gradle` sebelum setiap rilis baru.

---

## Fitur

**Beranda** — jumlah kolam, ikan dipelihara, siklus aktif, pakan terpakai, target panen terdekat, pengeluaran siklus, estimasi hasil panen, peringatan (kematian beruntun, air di luar batas, belum sampling, target panen), aktivitas hari ini, ringkasan progres siklus, tips harian, catat cepat, dan aktivitas terakhir. Saat belum ada data, tampil keadaan kosong, bukan angka palsu.

**Belajar** — 66 materi dalam 9 kategori (A–I: pengenalan, persiapan, jenis kolam, benih, pakan, kualitas air, perawatan, panen, pengembangan usaha). Setiap materi berisi ringkasan, isi terstruktur, tips praktis, ilustrasi lokal, dan catatan sumber. Ada pencarian, bookmark, tanda sudah dibaca, dan progres belajar.

**Masalah & solusi** — 9 masalah umum (tidak mau makan, air berbau, ikan sering naik ke permukaan, tumbuh tidak merata, saling memangsa, banyak ikan mati, air terlalu keruh, pakan cepat habis tetapi pertumbuhan lambat, perubahan kondisi mendadak) dengan 6 bagian: gejala, kemungkinan penyebab, yang perlu diperiksa, langkah awal aman, pencegahan, kapan menghubungi ahli.

**Informasi kesehatan ikan** — 7 gejala umum dengan langkah awal aman. Bukan diagnosis; tidak menyarankan antibiotik atau bahan kimia.

**Kolam** — banyak kolam, ukuran meter/cm, bentuk persegi/bulat, volume otomatis atau manual, kapasitas rencana, riwayat per kolam (pakan, air, sampling, kematian, panen, siklus), edit, arsip, hapus dengan konfirmasi.

**Siklus budidaya** — 7 status (persiapan → selesai/dibatalkan) yang **hanya diubah oleh pengguna**, riwayat status, timeline, benih (jumlah, ukuran, berat, harga, sumber; pembelian benih bisa otomatis dicatat sebagai pengeluaran), tebar tambahan/pindah/koreksi populasi, target berat dan tanggal panen.

**Pakan** — catatan harian (jenis, merek, ukuran pelet, jumlah kg/gram, harga), total harian/mingguan/per siklus, perkiraan biaya pakan terpakai, grafik, perbandingan periode, daftar jenis pakan, dan kalkulator pakan dengan persentase yang bisa diubah (saran awal dari tabel RSNI3 6484.6).

**Kualitas air** — input manual suhu, pH, DO, amonia, nitrit, warna, bau, kondisi umum (pengukuran dan pengamatan dibedakan), grafik dengan garis batas, batas referensi yang bisa diubah (preset konvensional/bioflok/kustom), peringatan, panduan pertolongan pertama yang aman. Tidak ada sensor palsu.

**Sampling pertumbuhan** — berat rata-rata otomatis, perubahan dari sampling sebelumnya (g, %, g/hari), ekor/kg, biomassa (ditandai sebagai estimasi), grafik pertumbuhan.

**Kematian & kesehatan** — jumlah, gejala, perilaku, kondisi air, dugaan penyebab, tindakan; total, persentase terhadap tebar, tren mingguan.

**Kalender & pengingat** — tampilan bulan, daftar harian, aktivitas terlambat, 11 jenis aktivitas, pengulangan (harian, 2/3 hari, mingguan, 2 mingguan, bulanan), tandai selesai per hari, edit/hapus satu kejadian atau semua, notifikasi lokal (izin diminta hanya saat pengingat dinyalakan; bila ditolak, pengingat tetap tampil di kalender).

**Panen** — panen sebagian maupun total, berat, jumlah ekor (opsional), harga, pembeli; otomatis menghitung rata-rata berat dan pendapatan; bisa dicatat sebagai pemasukan. Panen tidak menutup siklus secara otomatis.

**Keuangan** — pengeluaran (10 kategori, investasi vs operasional) dan pemasukan, filter periode/kolam/siklus, total, laba/rugi, arus kas 6 bulan, rincian per kategori, pencegahan transaksi ganda, ekspor CSV. Format Rupiah Indonesia.

**Laporan siklus** — produksi, SR, FCR, kematian, pertumbuhan, rincian biaya dan pemasukan, biaya per kg, ekspor CSV.

**8 kalkulator** — volume kolam (persegi, bulat, kolam tanah miring), kebutuhan benih, kebutuhan pakan, estimasi panen, modal awal, keuntungan (termasuk harga impas), FCR, SR. Setiap kalkulator menampilkan rumus, satuan, asumsi, dan penjelasan; bisa diisi dari data siklus; hasil bisa disimpan ke riwayat.

**Jurnal** — catatan harian dengan kategori, kolam/siklus, hingga 4 foto (dikompres dan disimpan lokal), pencarian dan filter.

**Tips, fakta & istilah** — ±40 tips dalam 8 jenis dan 23 istilah budidaya.

**Profil & pengaturan** — tanpa login; nama, usaha, lokasi, pengalaman, skala; statistik penggunaan; tema terang/gelap/sistem; satuan volume dan pakan; notifikasi; jam pengingat bawaan; tips harian; batas kualitas air; reset pengaturan; hapus semua data dengan konfirmasi ketik "HAPUS".

**Backup & ekspor** — backup JSON (termasuk foto), restore dengan validasi dan ringkasan isi sebelum disetujui, mode gabung atau ganti (satu transaksi: bila gagal, data lama utuh), tanggal backup terakhir, ekspor CSV transaksi, panen, dan laporan siklus.

## Izin dan privasi

| Izin | Alasan |
| --- | --- |
| `POST_NOTIFICATIONS` | Pengingat aktivitas. Diminta hanya saat pengguna menyalakan pengingat. |
| `RECEIVE_BOOT_COMPLETED`, `WAKE_LOCK` | Menjaga pengingat tetap terjadwal setelah ponsel dinyalakan ulang (ditambahkan plugin notifikasi). |
| `INTERNET` | Dibutuhkan WebView Capacitor. Aplikasi hanya memuat file lokal dan tidak melakukan panggilan jaringan; Content-Security-Policy hanya mengizinkan koneksi ke aplikasi sendiri. |

`SCHEDULE_EXACT_ALARM` sengaja dihapus (pengingat memakai alarm tidak-eksak). Foto dipilih lewat pemilih foto sistem sehingga **tidak ada izin kamera atau penyimpanan**. File backup/CSV disimpan lewat menu bagikan Android. Cadangan cloud otomatis Android dinonaktifkan; pindahkan data lewat **Profil → Backup & ekspor**.

## Struktur proyek

```
src/
  App.tsx              routing, tombol kembali Android, notifikasi, start-up
  models/types.ts      tipe data semua entitas
  db/db.ts             skema Dexie (IndexedDB) dengan versi & migrasi
  services/            lapisan repository: validasi, simpan/hapus, analitik siklus,
                       peringatan, notifikasi, backup/restore, CSV, foto, file
  calculators/         rumus murni (formulas.ts) + definisi 8 kalkulator
  content/             materi belajar, masalah & solusi, kesehatan, tips, istilah
  constants/           opsi pilihan, jenis lele, batas kualitas air
  components/          komponen UI, form, sheet, grafik, foto, ilustrasi
  forms/               form kolam, siklus, pakan, air, sampling, kematian, panen, transaksi, aktivitas, jurnal
  pages/               halaman per fitur (home, learn, farm, calculators, harvest, profile)
  hooks/               hook data (useLiveQuery), submit, back button
  utils/               tanggal, format angka/Rupiah, pengaturan, tema, toast
  styles/index.css     sistem desain (warna, komponen, mode gelap)
tests/                 unit test (vitest + fake-indexeddb)
android/               proyek Android (ikon, splash, manifest, signing)
```

## Sumber referensi

- SNI 6484.3:2014 — suhu pemeliharaan 25–30 °C.
- RSNI3 6484.6 (pembesaran lele sistem bioflok) — padat tebar, pH 6,5–8, DO > 2 mg/L, TAN < 5 mg/L, tabel rasio pakan menurut bobot, pengurangan pakan saat suhu < 24 °C.
- BPTP Kalimantan Selatan, Kementan (2012) — budidaya lele di kolam terpal.
- Jurnal riset Balitbang KP (KKP) — FCR, SR, nitrit 0,06 mg/L (PP 82/2001), DO ≥ 3 mg/L (Stickney 2005).

Angka standar dipakai sebagai panduan umum dan bisa diubah pengguna. Semua estimasi diberi label estimasi.

## Skenario uji manual

1. Pasang baru: onboarding 3 layar, tombol Lewati berfungsi, nama opsional.
2. Tambah kolam (ukuran cm), cek volume otomatis; buat siklus dengan "catat pembelian benih", cek pengeluaran di Keuangan.
3. Catat pakan, air (nilai pH di luar batas → peringatan di Beranda), sampling, kematian; buka detail siklus dan grafik.
4. Jadwalkan aktivitas berulang dengan pengingat 2 menit ke depan, izinkan notifikasi, kunci layar; ketuk notifikasi → membuka kalender pada tanggal tersebut. Tandai selesai.
5. Tolak izin notifikasi → aktivitas tetap tampil di Kalender dan Pengaturan menjelaskan cara mengizinkan.
6. Catat panen sebagian dengan harga → pemasukan otomatis; status siklus tetap; ubah status ke Selesai secara manual.
7. Tambah transaksi yang sama dua kali → muncul konfirmasi transaksi ganda.
8. Gunakan kalkulator pakan "Isi dari data siklus", simpan ke riwayat, buka lagi dari riwayat.
9. Jurnal dengan foto → backup JSON → hapus semua data → restore (ganti) → data dan foto kembali.
10. Coba restore file yang bukan backup → ditolak, data tidak berubah.
11. Mode gelap, tombol kembali Android menutup sheet/dialog sebelum pindah halaman, keyboard tidak menutupi isian.
