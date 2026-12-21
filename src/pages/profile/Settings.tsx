import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BellOff, RotateCcw, Trash2 } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Banner, Button, Card, Section, Segmented } from '../../components/ui';
import { NumberField, SwitchRow, TextField, TimeField } from '../../components/form';
import { ConfirmDialog } from '../../components/Sheet';
import { WATER_PARAMS, WATER_PRESETS, type Range, type WaterParam, type WaterRanges } from '../../constants/water';
import { ensureNotificationPermission, notificationPermission, rescheduleAllReminders, type PermissionState } from '../../services/notifications';
import { wipeAllData } from '../../services/profile';
import { applyTheme } from '../../utils/theme';
import { resetSettings, updateSettings, useSettings, type ThemePref } from '../../utils/settings';
import { numToInput, parseNumber } from '../../utils/format';
import { isValidTime } from '../../utils/dates';
import { toast, toastError } from '../../utils/toast';

const PERM_TEXT: Record<PermissionState, string> = {
  granted: 'Izin notifikasi diberikan.',
  denied: 'Izin notifikasi ditolak. Pengingat tetap terlihat di Kalender, tetapi tidak muncul sebagai notifikasi. Anda dapat mengizinkannya lewat Pengaturan Android > Aplikasi > Ternak Lele > Notifikasi.',
  prompt: 'Izin akan diminta saat Anda menyalakan pengingat.',
  unsupported: 'Notifikasi hanya tersedia di aplikasi Android.',
};

function WaterRangeEditor() {
  const settings = useSettings();
  const r = settings.waterRanges;
  const [draft, setDraft] = useState<Record<string, string>>({});

  useEffect(() => {
    const d: Record<string, string> = {};
    for (const p of WATER_PARAMS) {
      const range = r[p.key];
      d[`${p.key}.min`] = numToInput(range.min);
      d[`${p.key}.max`] = numToInput(range.max);
    }
    setDraft(d);
  }, [r]);

  const setPreset = (preset: 'konvensional' | 'bioflok') => {
    updateSettings({ waterRanges: WATER_PRESETS[preset] });
    toast(`Batas ${preset === 'bioflok' ? 'bioflok' : 'kolam konvensional'} dipakai`);
  };

  const save = () => {
    const next: WaterRanges = { ...r, preset: 'kustom' };
    for (const p of WATER_PARAMS) {
      const min = parseNumber(draft[`${p.key}.min`]);
      const max = parseNumber(draft[`${p.key}.max`]);
      if (min !== undefined && max !== undefined && min > max) {
        toastError(new Error(`${p.label}: batas bawah lebih besar dari batas atas.`));
        return;
      }
      if ((min !== undefined && min < 0) || (max !== undefined && max < 0) || (p.key === 'ph' && max !== undefined && max > 14)) {
        toastError(new Error(`${p.label}: nilai tidak wajar.`));
        return;
      }
      const range: Range = {};
      if (min !== undefined) range.min = min;
      if (max !== undefined) range.max = max;
      next[p.key as WaterParam] = range;
    }
    updateSettings({ waterRanges: next });
    toast('Batas kualitas air disimpan');
  };

  return (
    <Card>
      <Segmented
        options={[
          { value: 'konvensional', label: 'Konvensional' },
          { value: 'bioflok', label: 'Bioflok' },
          ...(r.preset === 'kustom' ? [{ value: 'kustom' as const, label: 'Kustom' }] : []),
        ]}
        value={r.preset}
        onChange={(v) => v !== 'kustom' && setPreset(v)}
      />
      <p className="tiny subtle mt-2">Batas ini dipakai untuk memberi tanda pada catatan kualitas air. Kosongkan kolom bila tidak ingin memakai batas tersebut.</p>
      <div className="stack mt-2">
        {WATER_PARAMS.map((p) => (
          <div key={p.key}>
            <div className="small bold">
              {p.label} {p.unit && <span className="subtle">({p.unit})</span>}
            </div>
            <div className="grid-2">
              <NumberField label="Minimal" value={draft[`${p.key}.min`] ?? ''} onChange={(v) => setDraft((d) => ({ ...d, [`${p.key}.min`]: v }))} />
              <NumberField label="Maksimal" value={draft[`${p.key}.max`] ?? ''} onChange={(v) => setDraft((d) => ({ ...d, [`${p.key}.max`]: v }))} />
            </div>
          </div>
        ))}
        <Button onClick={save}>Simpan batas kustom</Button>
      </div>
      <p className="tiny subtle mt-3" style={{ marginBottom: 0 }}>
        Konvensional: suhu 25–30 °C (SNI 6484.3:2014), pH 6,5–8,5, DO ≥ 3 mg/L, amonia ≤ 0,1 mg/L, nitrit ≤ 0,06 mg/L. Bioflok (RSNI3 6484.6): suhu 25–30 °C, pH 6,5–8, DO &gt; 2 mg/L, TAN &lt; 5 mg/L. Ini panduan umum; sesuaikan dengan saran penyuluh setempat.
      </p>
    </Card>
  );
}

export default function Settings() {
  const settings = useSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const [perm, setPerm] = useState<PermissionState>('unsupported');
  const [time, setTime] = useState(settings.defaultReminderTime);
  const [wipeOpen, setWipeOpen] = useState(false);
  const [wipeText, setWipeText] = useState('');
  const [wiping, setWiping] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    notificationPermission().then(setPerm);
  }, []);

  useEffect(() => {
    if (location.hash === '#air') setTimeout(() => document.getElementById('air')?.scrollIntoView({ behavior: 'smooth' }), 150);
  }, [location.hash]);

  const setTheme = (t: ThemePref) => {
    updateSettings({ theme: t });
    applyTheme();
  };

  const toggleNotif = async (on: boolean) => {
    if (on) {
      const p = await ensureNotificationPermission();
      setPerm(p);
      if (p === 'denied') toast('Izin notifikasi ditolak', 'Pengingat tetap tampil di Kalender.', 'info');
    }
    updateSettings({ notificationsEnabled: on });
    const n = await rescheduleAllReminders().catch(() => 0);
    if (on && n) toast(`${n} pengingat dijadwalkan`);
    if (!on) toast('Notifikasi pengingat dimatikan', undefined, 'info');
  };

  const saveTime = (v: string) => {
    setTime(v);
    if (isValidTime(v)) updateSettings({ defaultReminderTime: v });
  };

  const wipe = async () => {
    setWiping(true);
    try {
      await wipeAllData();
      await rescheduleAllReminders().catch(() => 0);
      updateSettings({ lastBackupAt: null });
      toast('Semua data dihapus');
      setWipeOpen(false);
      navigate('/', { replace: true });
    } catch (e) {
      toastError(e);
    } finally {
      setWiping(false);
    }
  };

  return (
    <div className="stack">
      <PageHeader title="Pengaturan" back="/profil" />

      <Section title="Tampilan">
        <Card>
          <div className="small bold mb-2">Tema</div>
          <Segmented
            options={[
              { value: 'light', label: 'Terang' },
              { value: 'dark', label: 'Gelap' },
              { value: 'system', label: 'Ikuti sistem' },
            ]}
            value={settings.theme}
            onChange={setTheme}
          />
          <div className="mt-3">
            <SwitchRow title="Tampilkan tips harian" description="Tips singkat di Beranda, berganti setiap hari" checked={settings.showDailyTip} onChange={(v) => updateSettings({ showDailyTip: v })} />
          </div>
        </Card>
      </Section>

      <Section title="Satuan">
        <Card>
          <div className="small bold mb-2">Volume kolam</div>
          <Segmented
            options={[
              { value: 'liter', label: 'Liter' },
              { value: 'm3', label: 'Meter kubik (m³)' },
            ]}
            value={settings.volumeUnit}
            onChange={(v) => updateSettings({ volumeUnit: v })}
          />
          <div className="small bold mb-2 mt-3">Input pakan bawaan</div>
          <Segmented
            options={[
              { value: 'kg', label: 'Kilogram' },
              { value: 'g', label: 'Gram' },
            ]}
            value={settings.feedUnit}
            onChange={(v) => updateSettings({ feedUnit: v })}
          />
          <div className="kv mt-3">
            <span className="k">Mata uang</span>
            <span className="v">Rupiah (Rp)</span>
          </div>
          <p className="tiny subtle" style={{ margin: 0 }}>
            Ukuran kolam diisi dalam meter atau sentimeter; berat ikan dalam gram; data disimpan dalam kg dan liter.
          </p>
        </Card>
      </Section>

      <Section title="Notifikasi pengingat">
        <Card>
          <SwitchRow title="Notifikasi pengingat" description="Untuk aktivitas yang pengingatnya dinyalakan" checked={settings.notificationsEnabled} onChange={toggleNotif} />
          <div className="mt-2">
            <TimeField label="Jam pengingat bawaan" hint="Dipakai saat membuat aktivitas baru" value={time} onChange={saveTime} />
          </div>
          {settings.notificationsEnabled && (
            <div className="mt-2">
              <Banner tone={perm === 'denied' ? 'warning' : 'neutral'} icon={perm === 'denied' ? <BellOff size={18} /> : undefined}>
                {PERM_TEXT[perm]}
              </Banner>
            </div>
          )}
          <p className="tiny subtle mt-2" style={{ marginBottom: 0 }}>
            Pengingat dijadwalkan di perangkat tanpa internet. Sebagian ponsel menunda notifikasi saat mode hemat baterai aktif; waktu tampil bisa bergeser beberapa menit.
          </p>
        </Card>
      </Section>

      <div id="air" style={{ scrollMarginTop: 16 }}>
        <Section title="Batas kualitas air">
          <WaterRangeEditor />
        </Section>
      </div>

      <Section title="Data">
        <Card>
          <div className="stack">
            <Button variant="secondary" icon={<RotateCcw size={18} />} onClick={() => setResetOpen(true)}>
              Kembalikan pengaturan bawaan
            </Button>
            <Button variant="danger-soft" icon={<Trash2 size={18} />} onClick={() => setWipeOpen(true)}>
              Hapus semua data
            </Button>
            <p className="tiny subtle" style={{ margin: 0 }}>
              Semua data hanya tersimpan di perangkat ini. Buat backup sebelum menghapus data atau berganti ponsel.
            </p>
          </div>
        </Card>
      </Section>

      <ConfirmDialog
        open={resetOpen}
        title="Kembalikan pengaturan bawaan?"
        message="Tema, satuan, notifikasi, dan batas kualitas air kembali ke bawaan. Data budidaya tidak terhapus."
        onConfirm={() => {
          resetSettings();
          applyTheme();
          rescheduleAllReminders().catch(() => 0);
          setTime('07:00');
          setResetOpen(false);
          toast('Pengaturan dikembalikan');
        }}
        onCancel={() => setResetOpen(false)}
      />
      <ConfirmDialog
        open={wipeOpen}
        title="Hapus semua data?"
        message="Semua kolam, siklus, catatan, keuangan, jurnal, foto, dan riwayat akan dihapus permanen dari perangkat ini. Tindakan ini tidak bisa dibatalkan."
        confirmLabel="Hapus semua"
        danger
        busy={wiping}
        confirmDisabled={wipeText.trim().toUpperCase() !== 'HAPUS'}
        onConfirm={wipe}
        onCancel={() => {
          setWipeOpen(false);
          setWipeText('');
        }}
      >
        <TextField label='Ketik "HAPUS" untuk konfirmasi' value={wipeText} onChange={setWipeText} maxLength={10} />
        <Button variant="ghost" size="sm" className="mt-2" onClick={() => navigate('/backup')}>
          Buat backup dulu
        </Button>
      </ConfirmDialog>
    </div>
  );
}
