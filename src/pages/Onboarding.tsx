import { useState } from 'react';
import { BookOpen, Calculator, ClipboardList, WifiOff } from 'lucide-react';
import { Button } from '../components/ui';
import { TextField } from '../components/form';
import { updateSettings } from '../utils/settings';
import { saveProfile, EMPTY_PROFILE } from '../services/profile';
import { Logo } from '../components/Logo';

const SLIDES = [
  { icon: BookOpen, title: 'Belajar budidaya lele', text: 'Panduan lengkap dari persiapan kolam sampai panen dan pemasaran, tersusun rapi dan bisa dibaca tanpa internet.' },
  { icon: ClipboardList, title: 'Kelola kolam & siklus', text: 'Catat benih, pakan, kualitas air, sampling, kematian, panen, dan keuangan. Semua angka berasal dari catatan Anda sendiri.' },
  { icon: Calculator, title: 'Hitung sebelum melangkah', text: 'Kalkulator volume, benih, pakan, estimasi panen, modal, keuntungan, FCR, dan SR lengkap dengan rumus dan asumsinya.' },
];

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const last = step === SLIDES.length;

  const finish = async () => {
    if (name.trim()) await saveProfile({ ...EMPTY_PROFILE, farmerName: name.trim() }).catch(() => undefined);
    updateSettings({ onboardingDone: true });
  };

  return (
    <div className="shell">
      <div className="page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', paddingTop: 'calc(var(--safe-top) + 24px)', paddingBottom: 'calc(var(--safe-bottom) + 24px)' }}>
        <div className="row-between">
          <Logo size={40} />
          {!last && (
            <button type="button" className="btn btn-ghost sm" onClick={() => setStep(SLIDES.length)}>
              Lewati
            </button>
          )}
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16 }}>
          {!last ? (
            (() => {
              const S = SLIDES[step];
              return (
                <>
                  <div className="empty-icon" style={{ width: 84, height: 84, borderRadius: 26, display: 'grid', placeItems: 'center', background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                    <S.icon size={40} />
                  </div>
                  <h1 className="title-xl">{S.title}</h1>
                  <p className="subtle" style={{ fontSize: 16 }}>
                    {S.text}
                  </p>
                </>
              );
            })()
          ) : (
            <>
              <h1 className="title-xl">Selamat datang 👋</h1>
              <p className="subtle" style={{ fontSize: 16 }}>
                Tidak perlu akun. Semua data tersimpan hanya di perangkat ini dan aplikasi bekerja penuh tanpa internet.
              </p>
              <div className="banner neutral">
                <span className="banner-icon">
                  <WifiOff size={18} />
                </span>
                <div>Tanpa iklan, tanpa pelacakan. Buat backup secara berkala di menu Profil agar data aman.</div>
              </div>
              <TextField label="Nama Anda (opsional)" value={name} onChange={setName} placeholder="Contoh: Pak Budi" maxLength={60} />
            </>
          )}
        </div>
        <div className="stack">
          <div className="row" style={{ justifyContent: 'center', gap: 6 }}>
            {[...SLIDES, null].map((_, i) => (
              <span key={i} style={{ width: i === step ? 22 : 8, height: 8, borderRadius: 99, background: i === step ? 'var(--primary)' : 'var(--line)', transition: 'width .2s' }} />
            ))}
          </div>
          <Button block onClick={() => (last ? finish() : setStep(step + 1))}>
            {last ? 'Mulai' : 'Lanjut'}
          </Button>
        </div>
      </div>
    </div>
  );
}
