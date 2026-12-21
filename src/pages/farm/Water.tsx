import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookOpen, Droplets, Plus, SlidersHorizontal } from 'lucide-react';
import { db } from '../../db/db';
import { PageHeader } from '../../components/PageHeader';
import { Badge, Banner, Button, Card, Chips, EmptyState, Section, Segmented } from '../../components/ui';
import { SelectField } from '../../components/form';
import { Chart, type Series } from '../../components/Chart';
import { WaterForm } from '../../forms/WaterForm';
import { usePonds } from '../../hooks/data';
import { useAutoOpen } from '../../hooks/useAutoOpen';
import { useSettings } from '../../utils/settings';
import { checkRange, rangeLabel, WATER_PARAMS, type WaterParam } from '../../constants/water';
import { CONDITIONS, WATER_COLORS, WATER_SMELLS, labelOf } from '../../constants/options';
import { formatDateShort, relativeDay } from '../../utils/dates';
import { formatNumber } from '../../utils/format';
import { WaterList } from './RecordLists';

const FIRST_AID: Record<WaterParam, { low?: string[]; high?: string[] }> = {
  temperatureC: {
    low: ['Kurangi pakan (RSNI3 6484.6: ±80% bila suhu < 24 °C)', 'Tutup sebagian kolam pada malam hari bila memungkinkan', 'Hindari penggantian air besar dengan air yang lebih dingin'],
    high: ['Pasang peneduh', 'Tambah tinggi air atau air baru secara bertahap', 'Tambah aerasi karena oksigen turun saat air panas', 'Beri pakan pada pagi/sore yang lebih sejuk'],
  },
  ph: {
    low: ['Ukur ulang untuk memastikan', 'Pengapuran bertahap dengan kapur pertanian (tanyakan takaran ke penyuluh)', 'Kurangi bahan organik yang membusuk'],
    high: ['Ukur ulang pada pagi hari (pH siang biasanya lebih tinggi)', 'Ganti air sebagian secara bertahap', 'Kolam beton baru: bilas dan rendam ulang sebelum tebar'],
  },
  doMgL: { low: ['Hidupkan/tambah aerasi', 'Tambahkan air baru bertahap', 'Hentikan pakan sementara', 'Angkat sisa pakan dan kotoran'] },
  ammoniaMgL: { high: ['Kurangi atau hentikan pakan sementara', 'Ganti air sebagian secara bertahap', 'Buang lumpur dan sisa pakan', 'Tambah aerasi', 'Periksa apakah alat uji Anda mengukur TAN atau NH₃'] },
  nitriteMgL: { high: ['Ganti air sebagian secara bertahap', 'Kurangi pakan', 'Tambah aerasi', 'Hubungi penyuluh bila tetap tinggi'] },
};

export default function Water() {
  const navigate = useNavigate();
  const ponds = usePonds(true);
  const { waterRanges } = useSettings();
  const [open, setOpen] = useAutoOpen();
  const [pondId, setPondId] = useState('');
  const [param, setParam] = useState<WaterParam>('temperatureC');
  const [view, setView] = useState<'riwayat' | 'grafik' | 'panduan'>('riwayat');
  const all = useLiveQuery(() => db.water.orderBy('date').reverse().toArray(), []);
  const records = useMemo(() => (all ?? []).filter((w) => !pondId || w.pondId === pondId).sort((a, b) => b.date.localeCompare(a.date) || (b.time || '').localeCompare(a.time || '')), [all, pondId]);

  const latestByPond = useMemo(() => {
    const m = new Map<string, (typeof records)[number]>();
    for (const w of all ?? []) if (!m.has(w.pondId)) m.set(w.pondId, w);
    return m;
  }, [all]);

  const meta = WATER_PARAMS.find((p) => p.key === param)!;
  const chart = useMemo(() => {
    const pts = [...records].filter((w) => w[param] !== undefined).reverse().slice(-40);
    const labels = pts.map((w) => formatDateShort(w.date) + (w.time ? ` ${w.time}` : ''));
    const series: Series[] = [{ label: meta.label, data: pts.map((w) => w[param] as number), color: meta.color, fill: true }];
    const r = waterRanges[param];
    if (r.min !== undefined) series.push({ label: 'Batas bawah', data: pts.map(() => r.min!), color: '#D95C52', dashed: true });
    if (r.max !== undefined) series.push({ label: 'Batas atas', data: pts.map(() => r.max!), color: '#D95C52', dashed: true });
    return { labels, series, count: pts.length };
  }, [records, param, meta, waterRanges]);

  const pondsWithData = (ponds ?? []).filter((p) => latestByPond.has(p.id) && !p.archived);

  return (
    <div className="stack">
      <PageHeader title="Kualitas air" back="/budidaya" />
      <Banner>Aplikasi ini tidak membaca sensor. Semua angka adalah hasil ukur yang Anda masukkan; warna, bau, dan kondisi umum adalah penilaian pengamatan.</Banner>

      {pondsWithData.length > 0 && (
        <Section title="Kondisi terakhir per kolam">
          <div className="stack" style={{ gap: 8 }}>
            {pondsWithData.map((p) => {
              const w = latestByPond.get(p.id)!;
              const out = WATER_PARAMS.filter((x) => ['rendah', 'tinggi'].includes(checkRange(w[x.key], waterRanges[x.key])));
              const measured = WATER_PARAMS.filter((x) => w[x.key] !== undefined);
              return (
                <Card key={p.id} className="card-water" onClick={() => setPondId(p.id)}>
                  <div className="row-between">
                    <div className="title">{p.name}</div>
                    <Badge tone={out.length ? 'danger' : measured.length ? 'green' : undefined}>{out.length ? `${out.length} di luar referensi` : measured.length ? 'Dalam referensi' : 'Hanya pengamatan'}</Badge>
                  </div>
                  <div className="small subtle">
                    {relativeDay(w.date)}
                    {w.time ? `, ${w.time}` : ''}
                  </div>
                  <div className="row wrap mt-2" style={{ gap: 6 }}>
                    {measured.map((x) => {
                      const st = checkRange(w[x.key], waterRanges[x.key]);
                      return (
                        <Badge key={x.key} tone={st === 'normal' ? 'blue' : 'danger'}>
                          {x.short} {formatNumber(w[x.key], x.decimals)}
                          {x.unit === '°C' ? '°C' : ''}
                        </Badge>
                      );
                    })}
                    {w.color && <Badge>{labelOf(WATER_COLORS, w.color)}</Badge>}
                    {w.smell && <Badge>{labelOf(WATER_SMELLS, w.smell)}</Badge>}
                    {w.condition && <Badge tone={w.condition === 'baik' ? 'green' : 'warning'}>{labelOf(CONDITIONS, w.condition)}</Badge>}
                  </div>
                </Card>
              );
            })}
          </div>
        </Section>
      )}

      <SelectField label="Tampilkan kolam" value={pondId} onChange={setPondId} options={(ponds ?? []).map((p) => ({ value: p.id, label: p.name }))} placeholder="Semua kolam" />
      <Segmented
        options={[
          { value: 'riwayat', label: 'Riwayat' },
          { value: 'grafik', label: 'Grafik' },
          { value: 'panduan', label: 'Referensi' },
        ]}
        value={view}
        onChange={setView}
      />

      {view === 'riwayat' && (
        <WaterList
          records={records}
          empty={
            <EmptyState
              icon={<Droplets size={26} />}
              title="Belum ada catatan air"
              message="Catat suhu, pH, dan pengamatan warna/bau air secara rutin. Isi hanya yang benar-benar Anda ukur."
              action={
                <Button size="sm" variant="water" icon={<Plus size={16} />} onClick={() => setOpen(true)}>
                  Catat kualitas air
                </Button>
              }
            />
          }
        />
      )}

      {view === 'grafik' && (
        <>
          <Chips options={WATER_PARAMS.map((p) => ({ value: p.key, label: p.short }))} value={param} onChange={setParam} />
          {chart.count ? (
            <Card>
              <div className="small subtle mb-2">
                {meta.label} · referensi {rangeLabel(waterRanges[param], meta.unit)}
              </div>
              <Chart type="line" labels={chart.labels} series={chart.series} unit={meta.unit} beginAtZero={false} />
            </Card>
          ) : (
            <EmptyState icon={<Droplets size={24} />} title={`Belum ada data ${meta.short}`} message="Grafik hanya menampilkan nilai yang pernah Anda ukur." />
          )}
        </>
      )}

      {view === 'panduan' && (
        <div className="stack">
          <Card>
            <div className="row-between">
              <div className="title">Rentang referensi aktif</div>
              <Badge tone="blue">{waterRanges.preset === 'bioflok' ? 'Bioflok' : waterRanges.preset === 'kustom' ? 'Kustom' : 'Konvensional'}</Badge>
            </div>
            <p className="small subtle mt-1">Panduan umum, bukan jaminan. Kebutuhan bisa berbeda menurut umur ikan, kepadatan, dan sistem budidaya.</p>
            <Button variant="soft" size="sm" className="mt-2" icon={<SlidersHorizontal size={16} />} onClick={() => navigate('/pengaturan#air')}>
              Ubah rentang referensi
            </Button>
          </Card>
          {WATER_PARAMS.map((p) => (
            <Card key={p.key}>
              <div className="row-between">
                <div className="title">{p.label}</div>
                <Badge tone="blue">{rangeLabel(waterRanges[p.key], p.unit)}</Badge>
              </div>
              <p className="small mt-1" style={{ lineHeight: 1.55 }}>
                {p.explain}
              </p>
              {FIRST_AID[p.key].low && (
                <div className="mt-2">
                  <div className="small bold">Bila di bawah referensi — langkah awal aman:</div>
                  <ul className="small" style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                    {FIRST_AID[p.key].low!.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}
              {FIRST_AID[p.key].high && (
                <div className="mt-2">
                  <div className="small bold">Bila di atas referensi — langkah awal aman:</div>
                  <ul className="small" style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                    {FIRST_AID[p.key].high!.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>
          ))}
          <Banner tone="warning">Lakukan perubahan secara bertahap, jangan gegabah. Jangan menambahkan bahan kimia tanpa takaran yang jelas. Bila ikan mati terus bertambah, hubungi penyuluh perikanan.</Banner>
          <Button variant="secondary" icon={<BookOpen size={18} />} onClick={() => navigate('/belajar/kategori/air')}>
            Pelajari pengelolaan kualitas air
          </Button>
        </div>
      )}

      <button type="button" className="fab no-nav" style={{ background: 'var(--water)' }} onClick={() => setOpen(true)}>
        <Plus size={20} /> Catat air
      </button>
      <WaterForm open={open} onClose={() => setOpen(false)} pondId={pondId || undefined} />
    </div>
  );
}
