import { BookMarked, Lock, WifiOff } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Card, Section } from '../../components/ui';
import { Logo } from '../../components/Logo';

const REFERENCES = [
  'SNI 6484.3:2014 – Ikan lele dumbo (Clarias sp.) Bagian 3: Produksi induk (parameter suhu air pemeliharaan).',
  'RSNI3 6484.6 – Ikan lele dumbo (Clarias sp.) Bagian 6: Produksi pembesaran sistem bioflok (padat tebar, kualitas air, rasio pakan, ukuran benih).',
  'Balai Pengkajian Teknologi Pertanian (BPTP) Kalimantan Selatan, Kementerian Pertanian (2012) – Budidaya ikan lele di kolam terpal.',
  'Jurnal riset Kementerian Kelautan dan Perikanan (Balitbang KP) – perbandingan FCR, SR, dan kualitas air budidaya lele; batas nitrit PP 82/2001 dan oksigen terlarut menurut Stickney (2005).',
  'Kementerian Kelautan dan Perikanan – informasi varietas lele unggul (sangkuriang, mutiara, masamo).',
];

export default function About() {
  return (
    <div className="stack">
      <PageHeader title="Tentang aplikasi" back="/profil" />
      <Card>
        <div className="row">
          <Logo size={52} />
          <div>
            <div className="title">Ternak Lele</div>
            <div className="small subtle">Tutorial & Manajemen · versi {__APP_VERSION__}</div>
          </div>
        </div>
        <p className="small mt-3" style={{ marginBottom: 0, lineHeight: 1.6 }}>
          Aplikasi belajar dan pencatatan budidaya lele untuk pemula hingga peternak skala kecil. Semua fitur bekerja tanpa internet.
        </p>
      </Card>

      <Section title="Privasi">
        <Card>
          <div className="row small" style={{ alignItems: 'flex-start' }}>
            <Lock size={18} className="text-primary" style={{ flexShrink: 0 }} />
            <span>Tidak ada akun, iklan, analitik, atau pelacakan. Data Anda tidak pernah dikirim ke server mana pun dan hanya tersimpan di perangkat ini.</span>
          </div>
          <div className="row small mt-2" style={{ alignItems: 'flex-start' }}>
            <WifiOff size={18} className="text-primary" style={{ flexShrink: 0 }} />
            <span>Aplikasi tidak memerlukan koneksi internet dan tidak menghubungi server mana pun. Izin yang diminta saat dipakai hanya notifikasi, untuk pengingat yang Anda nyalakan. Foto dipilih lewat pemilih foto sistem, tanpa izin kamera atau penyimpanan.</span>
          </div>
        </Card>
      </Section>

      <Section title="Sumber referensi">
        <Card>
          <ul className="small" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.6 }}>
            {REFERENCES.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <div className="row tiny subtle mt-2" style={{ alignItems: 'flex-start' }}>
            <BookMarked size={14} style={{ flexShrink: 0 }} />
            <span>Angka dari standar dan penelitian dipakai sebagai panduan umum. Kondisi setiap kolam berbeda; konsultasikan dengan penyuluh perikanan setempat untuk keputusan penting.</span>
          </div>
        </Card>
      </Section>

      <Section title="Penafian">
        <Card>
          <p className="small" style={{ margin: 0, lineHeight: 1.6 }}>
            Hasil kalkulator, estimasi panen, FCR, dan SR adalah perkiraan berdasarkan data yang Anda masukkan. Informasi kesehatan ikan bukan diagnosis. Jangan menggunakan antibiotik, pestisida, atau bahan kimia tanpa anjuran tenaga ahli.
          </p>
        </Card>
      </Section>
    </div>
  );
}
