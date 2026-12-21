import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Calculator, Package, Pencil, Plus, Trash2, Wheat } from 'lucide-react';
import { db } from '../../db/db';
import { PageHeader } from '../../components/PageHeader';
import { Button, Card, EmptyState, KV, List, ListItem, Section, Segmented, StatCard } from '../../components/ui';
import { SelectField } from '../../components/form';
import { ConfirmDialog, Sheet } from '../../components/Sheet';
import { Chart } from '../../components/Chart';
import { FeedingForm } from '../../forms/FeedingForm';
import { FeedTypeForm } from '../../forms/SmallForms';
import { useCycles, useFeedTypes } from '../../hooks/data';
import { useAutoOpen } from '../../hooks/useAutoOpen';
import { deleteFeedType } from '../../services/records';
import { groupByDate } from '../../services/analytics';
import { FEED_KINDS, labelOf } from '../../constants/options';
import { addDays, formatDateShort, startOfWeek, today } from '../../utils/dates';
import { formatKg, formatNumber, formatPercent, formatRupiah } from '../../utils/format';
import { toast } from '../../utils/toast';
import type { FeedType } from '../../models/types';
import { FeedingList } from './RecordLists';

export default function Feeding() {
  const navigate = useNavigate();
  const cycles = useCycles();
  const feedTypes = useFeedTypes(true);
  const [open, setOpen] = useAutoOpen();
  const [cycleId, setCycleId] = useState('');
  const [view, setView] = useState<'riwayat' | 'grafik' | 'jenis'>('riwayat');
  const [ftEdit, setFtEdit] = useState<FeedType | null | 'new'>(null);
  const [ftDel, setFtDel] = useState<FeedType | null>(null);
  const [range, setRange] = useState<'14' | '30' | '90'>('30');

  const all = useLiveQuery(() => db.feedings.orderBy('date').reverse().toArray(), []);
  const records = useMemo(() => (all ?? []).filter((f) => !cycleId || f.cycleId === cycleId).sort((a, b) => b.date.localeCompare(a.date) || (b.time || '').localeCompare(a.time || '')), [all, cycleId]);

  const now = today();
  const stats = useMemo(() => {
    const sum = (from: string, to: string) => records.filter((f) => f.date >= from && f.date <= to).reduce((s, f) => s + f.amountKg, 0);
    const wk = startOfWeek(now);
    const thisWeek = sum(wk, now);
    const lastWeekSameSpan = sum(addDays(wk, -7), addDays(now, -7));
    const total = records.reduce((s, f) => s + f.amountKg, 0);
    const cost = records.reduce((s, f) => s + (f.pricePerKg ? f.amountKg * f.pricePerKg : 0), 0);
    const priced = records.filter((f) => f.pricePerKg).length;
    return { today: sum(now, now), thisWeek, lastWeekSameSpan, total, cost, priced };
  }, [records, now]);

  const chart = useMemo(() => {
    const days = Number(range);
    const from = addDays(now, -(days - 1));
    const g = groupByDate(records.filter((f) => f.date >= from), (f) => f.date, (f) => f.amountKg);
    const labels: string[] = [];
    const data: number[] = [];
    for (let i = 0; i < days; i++) {
      const d = addDays(from, i);
      labels.push(formatDateShort(d));
      data.push(Math.round((g.get(d) ?? 0) * 100) / 100);
    }
    // Perbandingan mingguan (8 minggu terakhir)
    const weeks: string[] = [];
    const wdata: number[] = [];
    const wk = startOfWeek(now);
    for (let i = 7; i >= 0; i--) {
      const start = addDays(wk, -7 * i);
      const end = addDays(start, 6);
      weeks.push(formatDateShort(start));
      wdata.push(Math.round(records.filter((f) => f.date >= start && f.date <= end).reduce((s, f) => s + f.amountKg, 0) * 100) / 100);
    }
    return { daily: { labels, series: [{ label: 'Pakan harian', data, color: '#176B45' }] }, weekly: { labels: weeks, series: [{ label: 'Pakan mingguan', data: wdata, color: '#3198B5' }] } };
  }, [records, range, now]);

  const diff = stats.lastWeekSameSpan > 0 ? ((stats.thisWeek - stats.lastWeekSameSpan) / stats.lastWeekSameSpan) * 100 : undefined;

  return (
    <div className="stack">
      <PageHeader title="Pemberian pakan" back="/budidaya" />
      <SelectField label="Tampilkan siklus" value={cycleId} onChange={setCycleId} options={(cycles ?? []).map((c) => ({ value: c.id, label: c.name }))} placeholder="Semua siklus" />

      <div className="grid-2">
        <StatCard icon={<Wheat size={17} />} label="Hari ini" value={formatKg(stats.today)} />
        <StatCard icon={<Wheat size={17} />} label="Minggu ini" value={formatKg(stats.thisWeek)} sub={diff !== undefined ? `${diff >= 0 ? '+' : ''}${formatPercent(diff, 0)} vs minggu lalu (hari yang sama)` : 'Senin s.d. hari ini'} />
        <StatCard icon={<Wheat size={17} />} label={cycleId ? 'Total siklus' : 'Total semua'} value={formatKg(stats.total)} tone="water" />
        <StatCard icon={<Wheat size={17} />} label="Estimasi biaya pakan" value={stats.cost ? formatRupiah(stats.cost) : '—'} sub={stats.priced < records.length ? `${records.length - stats.priced} catatan tanpa harga` : 'pakan terpakai'} tone="warning" />
      </div>

      <Button variant="soft" icon={<Calculator size={18} />} onClick={() => navigate('/kalkulator/pakan')}>
        Hitung kebutuhan pakan
      </Button>

      <Segmented
        options={[
          { value: 'riwayat', label: 'Riwayat' },
          { value: 'grafik', label: 'Grafik' },
          { value: 'jenis', label: 'Jenis pakan' },
        ]}
        value={view}
        onChange={setView}
      />

      {view === 'riwayat' && (
        <FeedingList
          records={records}
          empty={
            <EmptyState
              icon={<Wheat size={26} />}
              title="Belum ada catatan pakan"
              message="Catat setiap pemberian pakan untuk melihat total harian, mingguan, biaya, dan FCR siklus."
              action={
                <Button size="sm" icon={<Plus size={16} />} onClick={() => setOpen(true)}>
                  Catat pakan
                </Button>
              }
            />
          }
        />
      )}

      {view === 'grafik' &&
        (records.length ? (
          <>
            <Section title="Penggunaan pakan harian (kg)">
              <Card>
                <Segmented options={[{ value: '14', label: '14 hari' }, { value: '30', label: '30 hari' }, { value: '90', label: '90 hari' }]} value={range} onChange={setRange} />
                <div className="mt-3">
                  <Chart type="bar" labels={chart.daily.labels} series={chart.daily.series} unit="kg" />
                </div>
              </Card>
            </Section>
            <Section title="Perbandingan mingguan (kg)">
              <Card>
                <Chart type="bar" labels={chart.weekly.labels} series={chart.weekly.series} unit="kg" />
                <p className="tiny subtle mt-2">Label menunjukkan hari Senin awal minggu.</p>
              </Card>
            </Section>
          </>
        ) : (
          <EmptyState icon={<Wheat size={26} />} title="Grafik belum tersedia" message="Grafik muncul setelah ada catatan pemberian pakan." />
        ))}

      {view === 'jenis' && (
        <div className="stack">
          <p className="small subtle">Simpan jenis pakan yang sering Anda pakai beserta harganya agar pencatatan harian lebih cepat.</p>
          {feedTypes?.length ? (
            <List>
              {feedTypes.map((f) => (
                <ListItem
                  key={f.id}
                  icon={<Package size={18} />}
                  tone={f.archived ? 'neutral' : undefined}
                  title={`${f.name}${f.archived ? ' (diarsipkan)' : ''}`}
                  subtitle={[labelOf(FEED_KINDS, f.kind), f.brand, f.pelletSize, f.proteinPct ? `protein ${formatNumber(f.proteinPct)}%` : null].filter(Boolean).join(' · ')}
                  right={f.pricePerKg ? <span className="small">{formatRupiah(f.pricePerKg)}/kg</span> : undefined}
                  onClick={() => setFtEdit(f)}
                />
              ))}
            </List>
          ) : (
            <EmptyState icon={<Package size={24} />} title="Belum ada jenis pakan" />
          )}
          <Button variant="secondary" icon={<Plus size={18} />} onClick={() => setFtEdit('new')}>
            Tambah jenis pakan
          </Button>
        </div>
      )}

      <button type="button" className="fab no-nav" onClick={() => setOpen(true)}>
        <Plus size={20} /> Catat pakan
      </button>
      <FeedingForm open={open} onClose={() => setOpen(false)} cycleId={cycleId || undefined} />
      <FeedTypeForm open={ftEdit === 'new'} onClose={() => setFtEdit(null)} />
      <Sheet open={!!ftEdit && ftEdit !== 'new'} onClose={() => setFtEdit(null)} title={ftEdit && ftEdit !== 'new' ? ftEdit.name : ''}>
        {ftEdit && ftEdit !== 'new' && (
          <div className="stack">
            <Card flat>
              <KV k="Bentuk" v={labelOf(FEED_KINDS, ftEdit.kind)} />
              <KV k="Merek" v={ftEdit.brand || '—'} />
              <KV k="Ukuran pelet" v={ftEdit.pelletSize || '—'} />
              <KV k="Protein" v={ftEdit.proteinPct ? `${formatNumber(ftEdit.proteinPct)}%` : '—'} />
              <KV k="Harga per kg" v={ftEdit.pricePerKg ? formatRupiah(ftEdit.pricePerKg) : '—'} />
            </Card>
            <div className="row">
              <Button variant="danger-soft" icon={<Trash2 size={18} />} onClick={() => setFtDel(ftEdit)}>
                Hapus
              </Button>
              <FeedTypeEditButton feedType={ftEdit} onDone={() => setFtEdit(null)} />
            </div>
          </div>
        )}
      </Sheet>
      <ConfirmDialog
        open={!!ftDel}
        title="Hapus jenis pakan?"
        message="Jika jenis pakan ini sudah dipakai di catatan, ia akan diarsipkan saja agar riwayat tetap utuh."
        danger
        confirmLabel="Hapus"
        onCancel={() => setFtDel(null)}
        onConfirm={async () => {
          const r = await deleteFeedType(ftDel!.id);
          toast(r === 'archived' ? 'Jenis pakan diarsipkan' : 'Jenis pakan dihapus');
          setFtDel(null);
          setFtEdit(null);
        }}
      />
    </div>
  );
}

function FeedTypeEditButton({ feedType, onDone }: { feedType: FeedType; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button block icon={<Pencil size={18} />} onClick={() => setOpen(true)}>
        Edit
      </Button>
      <FeedTypeForm
        open={open}
        onClose={() => {
          setOpen(false);
          onDone();
        }}
        feedType={feedType}
      />
    </>
  );
}
