import { lazy, Suspense, useEffect, useState } from 'react';
import { HashRouter, Route, Routes, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { App as CapApp } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { Keyboard } from '@capacitor/keyboard';
import { db } from './db/db';
import { AppShell } from './layouts/AppShell';
import { Toaster } from './components/Toaster';
import { Button, Loading } from './components/ui';
import { handleBackPress } from './hooks/backstack';
import { useSettings } from './utils/settings';
import { installThemeWatcher } from './utils/theme';
import { isNative } from './utils/platform';
import { onNotificationTap, rescheduleAllReminders } from './services/notifications';
import { cleanupOrphanPhotos } from './services/photos';
import { Onboarding } from './pages/Onboarding';
import { Home } from './pages/home/Home';

const Learn = lazy(() => import('./pages/learn/Learn'));
const LearnCategory = lazy(() => import('./pages/learn/LearnCategory'));
const ArticleReader = lazy(() => import('./pages/learn/ArticleReader'));
const Problems = lazy(() => import('./pages/learn/Problems'));
const ProblemDetail = lazy(() => import('./pages/learn/ProblemDetail'));
const TipsPage = lazy(() => import('./pages/learn/TipsPage'));
const Farm = lazy(() => import('./pages/farm/Farm'));
const Ponds = lazy(() => import('./pages/farm/Ponds'));
const PondDetail = lazy(() => import('./pages/farm/PondDetail'));
const Cycles = lazy(() => import('./pages/farm/Cycles'));
const CycleDetail = lazy(() => import('./pages/farm/CycleDetail'));
const Feeding = lazy(() => import('./pages/farm/Feeding'));
const Water = lazy(() => import('./pages/farm/Water'));
const Sampling = lazy(() => import('./pages/farm/Sampling'));
const Mortality = lazy(() => import('./pages/farm/Mortality'));
const CalendarPage = lazy(() => import('./pages/farm/CalendarPage'));
const Journal = lazy(() => import('./pages/farm/Journal'));
const Calculators = lazy(() => import('./pages/calculators/Calculators'));
const CalculatorPage = lazy(() => import('./pages/calculators/CalculatorPage'));
const Harvest = lazy(() => import('./pages/harvest/Harvest'));
const Finance = lazy(() => import('./pages/harvest/Finance'));
const CycleReport = lazy(() => import('./pages/harvest/CycleReport'));
const Profile = lazy(() => import('./pages/profile/Profile'));
const Settings = lazy(() => import('./pages/profile/Settings'));
const Backup = lazy(() => import('./pages/profile/Backup'));
const About = lazy(() => import('./pages/profile/About'));

function ScrollManager() {
  const { pathname } = useLocation();
  const type = useNavigationType();
  useEffect(() => {
    if (type !== 'POP') window.scrollTo(0, 0);
  }, [pathname, type]);
  return null;
}

/** Tombol Back Android: tutup lapisan (sheet/dialog) dulu, lalu kembali, lalu keluar. */
function NativeBridge() {
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    if (!isNative()) return;
    const sub = CapApp.addListener('backButton', () => {
      if (handleBackPress()) return;
      const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
      if (idx > 0) navigate(-1);
      else if (location.pathname !== '/') navigate('/', { replace: true });
      else CapApp.exitApp();
    });
    return () => {
      sub.then((s) => s.remove());
    };
  }, [navigate, location.pathname]);

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    onNotificationTap((_id, date) => navigate(`/budidaya/kalender${date ? `?tanggal=${date}` : ''}`)).then((c) => (cleanup = c));
    // Jadwal ulang pengingat setiap aplikasi kembali dibuka.
    const resume = CapApp.addListener('appStateChange', (s) => {
      if (s.isActive) rescheduleAllReminders().catch(() => undefined);
    });
    return () => {
      cleanup?.();
      resume.then((r) => r.remove());
    };
  }, [navigate]);
  return null;
}

function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="center-screen">
      <div style={{ fontSize: 48 }}>🐟</div>
      <h1 className="title-lg">Halaman tidak ditemukan</h1>
      <p className="subtle">Data mungkin sudah dihapus.</p>
      <Button onClick={() => navigate('/', { replace: true })}>Kembali ke Beranda</Button>
    </div>
  );
}

export function App() {
  const settings = useSettings();
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    installThemeWatcher();
    // Pastikan kolom yang sedang diisi tetap terlihat saat keyboard muncul.
    const kb = isNative()
      ? Keyboard.addListener('keyboardDidShow', () => {
          const el = document.activeElement as HTMLElement | null;
          if (el && /INPUT|TEXTAREA|SELECT/.test(el.tagName)) setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50);
        })
      : null;
    db.open()
      .then(() => {
        setState('ready');
        rescheduleAllReminders().catch(() => undefined);
        cleanupOrphanPhotos().catch(() => undefined);
      })
      .catch((e: Error) => {
        console.error(e);
        setError(e?.message ?? String(e));
        setState('error');
      })
      .finally(() => {
        if (isNative()) SplashScreen.hide({ fadeOutDuration: 250 }).catch(() => undefined);
      });
    return () => {
      kb?.then((h) => h.remove());
    };
  }, []);

  if (state === 'loading') return <Loading label="Menyiapkan data…" />;
  if (state === 'error') {
    return (
      <div className="center-screen">
        <div style={{ fontSize: 48 }}>⚠️</div>
        <h1 className="title-lg">Penyimpanan tidak dapat dibuka</h1>
        <p className="subtle small">Data Anda tidak dihapus. Tutup lalu buka kembali aplikasi. Bila terus terjadi, kosongkan sebagian ruang penyimpanan perangkat.</p>
        <p className="formula" style={{ textAlign: 'left', wordBreak: 'break-all' }}>{error}</p>
        <Button onClick={() => window.location.reload()}>Coba lagi</Button>
      </div>
    );
  }

  return (
    <HashRouter>
      <Toaster />
      {!settings.onboardingDone ? (
        <Onboarding />
      ) : (
        <>
          <ScrollManager />
          <NativeBridge />
          <AppShell>
            <Suspense fallback={<Loading />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/belajar" element={<Learn />} />
                <Route path="/belajar/kategori/:categoryId" element={<LearnCategory />} />
                <Route path="/belajar/artikel/:articleId" element={<ArticleReader />} />
                <Route path="/belajar/masalah" element={<Problems kind="masalah" />} />
                <Route path="/belajar/kesehatan" element={<Problems kind="kesehatan" />} />
                <Route path="/belajar/:kind/:problemId" element={<ProblemDetail />} />
                <Route path="/belajar/tips" element={<TipsPage />} />
                <Route path="/budidaya" element={<Farm />} />
                <Route path="/budidaya/kolam" element={<Ponds />} />
                <Route path="/budidaya/kolam/:pondId" element={<PondDetail />} />
                <Route path="/budidaya/siklus" element={<Cycles />} />
                <Route path="/budidaya/siklus/:cycleId" element={<CycleDetail />} />
                <Route path="/budidaya/pakan" element={<Feeding />} />
                <Route path="/budidaya/air" element={<Water />} />
                <Route path="/budidaya/sampling" element={<Sampling />} />
                <Route path="/budidaya/kematian" element={<Mortality />} />
                <Route path="/budidaya/kalender" element={<CalendarPage />} />
                <Route path="/budidaya/jurnal" element={<Journal />} />
                <Route path="/kalkulator" element={<Calculators />} />
                <Route path="/kalkulator/:calcId" element={<CalculatorPage />} />
                <Route path="/panen" element={<Harvest />} />
                <Route path="/keuangan" element={<Finance />} />
                <Route path="/laporan/:cycleId" element={<CycleReport />} />
                <Route path="/profil" element={<Profile />} />
                <Route path="/pengaturan" element={<Settings />} />
                <Route path="/backup" element={<Backup />} />
                <Route path="/tentang" element={<About />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </AppShell>
        </>
      )}
    </HashRouter>
  );
}
