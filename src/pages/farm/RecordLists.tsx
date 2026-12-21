import { useState, type ReactNode } from 'react';
import { Droplets, Pencil, Scale, Skull, Trash2, Waves, Wheat, Users } from 'lucide-react';
import { List, ListItem, Badge, Button, EmptyState } from '../../components/ui';
import { ConfirmDialog, Sheet } from '../../components/Sheet';
import type { FeedingRecord, FishMortalityRecord, FishStockRecord, GrowthSamplingRecord, HarvestRecord, WaterQualityRecord } from '../../models/types';
import { FeedingForm } from '../../forms/FeedingForm';
import { WaterForm } from '../../forms/WaterForm';
import { SamplingForm } from '../../forms/SamplingForm';
import { MortalityForm } from '../../forms/MortalityForm';
import { HarvestForm } from '../../forms/HarvestForm';
import { StockForm } from '../../forms/SmallForms';
import { deleteRecord } from '../../services/records';
import { deleteHarvest } from '../../services/finance';
import { useNameMaps } from '../../hooks/data';
import { useSettings } from '../../utils/settings';
import { checkRange, WATER_PARAMS } from '../../constants/water';
import { CONDITIONS, STOCK_TYPES, WATER_COLORS, WATER_SMELLS, labelOf } from '../../constants/options';
import { formatDate, formatDateShort } from '../../utils/dates';
import { formatEkor, formatKg, formatNumber, formatRupiah } from '../../utils/format';
import { toast, toastError } from '../../utils/toast';

/** Lembar aksi (detail + edit + hapus) untuk satu catatan. */
function RecordSheet({ title, open, onClose, onEdit, onDelete, deleteMessage, children }: { title: string; open: boolean; onClose: () => void; onEdit: () => void; onDelete: () => Promise<void>; deleteMessage: string; children: ReactNode }) {
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <Sheet
        open={open}
        onClose={onClose}
        title={title}
        footer={
          <div className="row">
            <Button variant="danger-soft" icon={<Trash2 size={18} />} onClick={() => setConfirm(true)}>
              Hapus
            </Button>
            <Button block icon={<Pencil size={18} />} onClick={onEdit}>
              Edit
            </Button>
          </div>
        }
      >
        {children}
      </Sheet>
      <ConfirmDialog
        open={confirm}
        title="Hapus catatan ini?"
        message={deleteMessage}
        danger
        confirmLabel="Hapus"
        busy={busy}
        onCancel={() => setConfirm(false)}
        onConfirm={async () => {
          setBusy(true);
          try {
            await onDelete();
            toast('Catatan dihapus');
            setConfirm(false);
            onClose();
          } catch (e) {
            toastError(e, 'Gagal menghapus');
          } finally {
            setBusy(false);
          }
        }}
      />
    </>
  );
}

function Rows({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <div>
      {rows
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => (
          <div key={k} className="kv">
            <span className="k">{k}</span>
            <span className="v" style={{ maxWidth: '62%', whiteSpace: 'pre-wrap' }}>
              {v}
            </span>
          </div>
        ))}
    </div>
  );
}

function useSelected<T>() {
  const [selected, setSelected] = useState<T | null>(null);
  const [editing, setEditing] = useState<T | null>(null);
  return { selected, setSelected, editing, setEditing };
}

// ------------------------------------------------------------ Pakan

export function FeedingList({ records, showPond = true, empty }: { records: FeedingRecord[]; showPond?: boolean; empty?: ReactNode }) {
  const names = useNameMaps();
  const s = useSelected<FeedingRecord>();
  if (!records.length) return <>{empty ?? <EmptyState icon={<Wheat size={24} />} title="Belum ada catatan pakan" />}</>;
  const r = s.selected;
  return (
    <>
      <List>
        {records.map((f) => (
          <ListItem
            key={f.id}
            icon={<Wheat size={18} />}
            title={`${formatKg(f.amountKg)} · ${f.feedName}`}
            subtitle={[formatDateShort(f.date) + (f.time ? ` ${f.time}` : ''), showPond ? names?.pond.get(f.pondId)?.name : null, f.brand].filter(Boolean).join(' · ')}
            right={f.pricePerKg ? <span className="small subtle">{formatRupiah(f.amountKg * f.pricePerKg)}</span> : undefined}
            onClick={() => s.setSelected(f)}
            chevron={false}
          />
        ))}
      </List>
      <RecordSheet title="Pemberian pakan" open={!!r} onClose={() => s.setSelected(null)} onEdit={() => (s.setEditing(r), s.setSelected(null))} onDelete={() => deleteRecord('feedings', r!.id)} deleteMessage="Catatan pemberian pakan ini akan dihapus permanen.">
        {r && (
          <Rows
            rows={[
              ['Tanggal', `${formatDate(r.date)}${r.time ? `, ${r.time}` : ''}`],
              ['Kolam', names?.pond.get(r.pondId)?.name],
              ['Siklus', names?.cycle.get(r.cycleId)?.name],
              ['Pakan', r.feedName],
              ['Merek', r.brand],
              ['Ukuran pelet', r.pelletSize],
              ['Jumlah', formatKg(r.amountKg, 3)],
              ['Estimasi ikan', r.fishCountEst ? formatEkor(r.fishCountEst) : undefined],
              ['Harga per kg', r.pricePerKg ? formatRupiah(r.pricePerKg) : undefined],
              ['Estimasi biaya', r.pricePerKg ? formatRupiah(r.amountKg * r.pricePerKg) : undefined],
              ['Catatan', r.notes],
            ]}
          />
        )}
      </RecordSheet>
      <FeedingForm open={!!s.editing} onClose={() => s.setEditing(null)} record={s.editing ?? undefined} />
    </>
  );
}

// ------------------------------------------------------------ Air

export function WaterList({ records, showPond = true, empty }: { records: WaterQualityRecord[]; showPond?: boolean; empty?: ReactNode }) {
  const names = useNameMaps();
  const { waterRanges } = useSettings();
  const s = useSelected<WaterQualityRecord>();
  if (!records.length) return <>{empty ?? <EmptyState icon={<Droplets size={24} />} title="Belum ada catatan air" />}</>;
  const r = s.selected;
  const summary = (w: WaterQualityRecord) =>
    WATER_PARAMS.filter((p) => w[p.key] !== undefined)
      .map((p) => `${p.short} ${formatNumber(w[p.key], p.decimals)}${p.unit && p.unit !== '°C' ? '' : p.unit}`)
      .join(' · ') || [labelOf(WATER_COLORS, w.color), labelOf(WATER_SMELLS, w.smell)].filter((x) => x !== '—' && x !== 'Tidak dicatat').join(' · ') || 'Pengamatan';
  const outCount = (w: WaterQualityRecord) => WATER_PARAMS.filter((p) => ['rendah', 'tinggi'].includes(checkRange(w[p.key], waterRanges[p.key]))).length;
  return (
    <>
      <List>
        {records.map((w) => {
          const out = outCount(w);
          return (
            <ListItem
              key={w.id}
              icon={<Droplets size={18} />}
              tone={out ? 'danger' : 'water'}
              title={summary(w)}
              subtitle={[formatDateShort(w.date) + (w.time ? ` ${w.time}` : ''), showPond ? names?.pond.get(w.pondId)?.name : null].filter(Boolean).join(' · ')}
              right={out ? <Badge tone="danger">{out} di luar ref.</Badge> : w.condition ? <Badge tone={w.condition === 'baik' ? 'green' : w.condition === 'buruk' ? 'danger' : 'warning'}>{labelOf(CONDITIONS, w.condition)}</Badge> : undefined}
              onClick={() => s.setSelected(w)}
              chevron={false}
            />
          );
        })}
      </List>
      <RecordSheet title="Catatan kualitas air" open={!!r} onClose={() => s.setSelected(null)} onEdit={() => (s.setEditing(r), s.setSelected(null))} onDelete={() => deleteRecord('water', r!.id)} deleteMessage="Catatan kualitas air ini akan dihapus permanen.">
        {r && (
          <>
            <Rows
              rows={[
                ['Tanggal', `${formatDate(r.date)}${r.time ? `, ${r.time}` : ''}`],
                ['Kolam', names?.pond.get(r.pondId)?.name],
                ['Siklus', r.cycleId ? names?.cycle.get(r.cycleId)?.name : undefined],
              ]}
            />
            <div className="form-section mt-3">Hasil ukur</div>
            <Rows
              rows={WATER_PARAMS.map((p) => {
                const st = checkRange(r[p.key], waterRanges[p.key]);
                return [
                  p.label,
                  r[p.key] === undefined ? (
                    <span className="subtle">tidak diukur</span>
                  ) : (
                    <span className={st === 'normal' ? undefined : 'text-danger'}>
                      {formatNumber(r[p.key], p.decimals)} {p.unit} {st === 'rendah' ? '↓' : st === 'tinggi' ? '↑' : '✓'}
                    </span>
                  ),
                ];
              })}
            />
            <div className="form-section mt-3">Pengamatan</div>
            <Rows
              rows={[
                ['Warna', r.color ? labelOf(WATER_COLORS, r.color) : undefined],
                ['Bau', r.smell ? labelOf(WATER_SMELLS, r.smell) : undefined],
                ['Kondisi umum', r.condition ? labelOf(CONDITIONS, r.condition) : undefined],
                ['Catatan', r.notes],
              ]}
            />
          </>
        )}
      </RecordSheet>
      <WaterForm open={!!s.editing} onClose={() => s.setEditing(null)} record={s.editing ?? undefined} />
    </>
  );
}

// ------------------------------------------------------------ Sampling

export function SamplingList({ records, showPond = true, empty }: { records: GrowthSamplingRecord[]; showPond?: boolean; empty?: ReactNode }) {
  const names = useNameMaps();
  const s = useSelected<GrowthSamplingRecord>();
  if (!records.length) return <>{empty ?? <EmptyState icon={<Scale size={24} />} title="Belum ada sampling" />}</>;
  const r = s.selected;
  const avg = (x: GrowthSamplingRecord) => x.sampleWeightG / x.sampleCount;
  // Bandingkan dengan sampling sebelumnya pada siklus yang sama.
  const prevOf = (x: GrowthSamplingRecord) =>
    records.filter((y) => y.cycleId === x.cycleId && (y.date < x.date || (y.date === x.date && y.createdAt < x.createdAt))).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)[0];
  return (
    <>
      <List>
        {records.map((x) => {
          const p = prevOf(x);
          const gain = p ? avg(x) - avg(p) : undefined;
          return (
            <ListItem
              key={x.id}
              icon={<Scale size={18} />}
              title={`${formatNumber(avg(x), 1)} g/ekor`}
              subtitle={[formatDateShort(x.date), `${x.sampleCount} sampel`, showPond ? names?.pond.get(x.pondId)?.name : null].filter(Boolean).join(' · ')}
              right={gain !== undefined ? <span className={gain >= 0 ? 'text-primary small' : 'text-danger small'}>{gain >= 0 ? '+' : ''}{formatNumber(gain, 1)} g</span> : undefined}
              onClick={() => s.setSelected(x)}
              chevron={false}
            />
          );
        })}
      </List>
      <RecordSheet title="Sampling pertumbuhan" open={!!r} onClose={() => s.setSelected(null)} onEdit={() => (s.setEditing(r), s.setSelected(null))} onDelete={() => deleteRecord('samplings', r!.id)} deleteMessage="Catatan sampling ini akan dihapus permanen.">
        {r &&
          (() => {
            const p = prevOf(r);
            const a = avg(r);
            return (
              <Rows
                rows={[
                  ['Tanggal', formatDate(r.date)],
                  ['Siklus', names?.cycle.get(r.cycleId)?.name],
                  ['Jumlah sampel', `${r.sampleCount} ekor`],
                  ['Total berat sampel', `${formatNumber(r.sampleWeightG, 1)} g`],
                  ['Berat rata-rata', `${formatNumber(a, 1)} g/ekor`],
                  ['Ukuran', `${formatNumber(1000 / a, 1)} ekor/kg`],
                  ['Perubahan dari sebelumnya', p ? `${a - avg(p) >= 0 ? '+' : ''}${formatNumber(a - avg(p), 1)} g (${formatNumber(((a - avg(p)) / avg(p)) * 100, 1)}%)` : 'Sampling pertama'],
                  ['Perkiraan populasi', r.populationEst !== undefined ? formatEkor(r.populationEst) : undefined],
                  ['Estimasi biomassa', r.populationEst !== undefined ? formatKg((r.populationEst * a) / 1000) : undefined],
                  ['Catatan', r.notes],
                ]}
              />
            );
          })()}
      </RecordSheet>
      <SamplingForm open={!!s.editing} onClose={() => s.setEditing(null)} record={s.editing ?? undefined} />
    </>
  );
}

// ------------------------------------------------------------ Kematian

export function MortalityList({ records, showPond = true, empty }: { records: FishMortalityRecord[]; showPond?: boolean; empty?: ReactNode }) {
  const names = useNameMaps();
  const s = useSelected<FishMortalityRecord>();
  if (!records.length) return <>{empty ?? <EmptyState icon={<Skull size={24} />} title="Belum ada catatan kematian" />}</>;
  const r = s.selected;
  return (
    <>
      <List>
        {records.map((m) => (
          <ListItem
            key={m.id}
            icon={<Skull size={18} />}
            tone="danger"
            title={`${formatNumber(m.count, 0)} ekor mati`}
            subtitle={[formatDateShort(m.date), showPond ? names?.pond.get(m.pondId)?.name : null, m.symptoms || m.suspectedCause].filter(Boolean).join(' · ')}
            onClick={() => s.setSelected(m)}
            chevron={false}
          />
        ))}
      </List>
      <RecordSheet title="Catatan kematian" open={!!r} onClose={() => s.setSelected(null)} onEdit={() => (s.setEditing(r), s.setSelected(null))} onDelete={() => deleteRecord('mortality', r!.id)} deleteMessage="Catatan kematian ini akan dihapus dan populasi tercatat akan bertambah kembali.">
        {r && (
          <Rows
            rows={[
              ['Tanggal', formatDate(r.date)],
              ['Kolam', names?.pond.get(r.pondId)?.name],
              ['Siklus', names?.cycle.get(r.cycleId)?.name],
              ['Jumlah mati', formatEkor(r.count)],
              ['Gejala', r.symptoms],
              ['Perilaku', r.behavior],
              ['Kondisi air', r.waterCondition],
              ['Dugaan penyebab', r.suspectedCause],
              ['Tindakan', r.action],
              ['Catatan', r.notes],
            ]}
          />
        )}
      </RecordSheet>
      <MortalityForm open={!!s.editing} onClose={() => s.setEditing(null)} record={s.editing ?? undefined} />
    </>
  );
}

// ------------------------------------------------------------ Panen

export function HarvestList({ records, showPond = true, empty }: { records: HarvestRecord[]; showPond?: boolean; empty?: ReactNode }) {
  const names = useNameMaps();
  const s = useSelected<HarvestRecord>();
  if (!records.length) return <>{empty ?? <EmptyState icon={<Waves size={24} />} title="Belum ada catatan panen" />}</>;
  const r = s.selected;
  return (
    <>
      <List>
        {records.map((h) => (
          <ListItem
            key={h.id}
            icon={<Waves size={18} />}
            title={`${formatKg(h.totalWeightKg)}${h.fishCount ? ` · ${formatEkor(h.fishCount)}` : ''}`}
            subtitle={[formatDateShort(h.date), showPond ? names?.pond.get(h.pondId)?.name : null, h.buyer].filter(Boolean).join(' · ')}
            right={h.pricePerKg ? <span className="small bold">{formatRupiah(h.totalWeightKg * h.pricePerKg)}</span> : undefined}
            onClick={() => s.setSelected(h)}
            chevron={false}
          />
        ))}
      </List>
      <RecordSheet
        title="Catatan panen"
        open={!!r}
        onClose={() => s.setSelected(null)}
        onEdit={() => (s.setEditing(r), s.setSelected(null))}
        onDelete={() => deleteHarvest(r!.id)}
        deleteMessage={r?.incomeId ? 'Catatan panen dan pemasukan penjualan yang terhubung akan dihapus permanen.' : 'Catatan panen ini akan dihapus permanen.'}
      >
        {r && (
          <Rows
            rows={[
              ['Tanggal', formatDate(r.date)],
              ['Kolam', names?.pond.get(r.pondId)?.name],
              ['Siklus', names?.cycle.get(r.cycleId)?.name],
              ['Total berat', formatKg(r.totalWeightKg)],
              ['Jumlah ikan', r.fishCount !== undefined ? formatEkor(r.fishCount) : 'Tidak dihitung'],
              ['Rata-rata berat', r.fishCount ? `${formatNumber((r.totalWeightKg * 1000) / r.fishCount, 1)} g/ekor` : undefined],
              ['Harga per kg', r.pricePerKg ? formatRupiah(r.pricePerKg) : undefined],
              ['Total pendapatan', r.pricePerKg ? formatRupiah(r.totalWeightKg * r.pricePerKg) : undefined],
              ['Pembeli', r.buyer],
              ['Tercatat di Keuangan', r.incomeId ? 'Ya' : 'Tidak'],
              ['Panen terakhir', r.isFinal ? 'Ya' : 'Tidak'],
              ['Catatan', r.notes],
            ]}
          />
        )}
      </RecordSheet>
      <HarvestForm open={!!s.editing} onClose={() => s.setEditing(null)} record={s.editing ?? undefined} />
    </>
  );
}

// ------------------------------------------------------------ Perubahan stok

export function StockList({ records, cycleId }: { records: FishStockRecord[]; cycleId: string }) {
  const s = useSelected<FishStockRecord>();
  if (!records.length) return null;
  const r = s.selected;
  const plus = (t: FishStockRecord['type']) => t === 'tambah' || t === 'koreksi_tambah';
  return (
    <>
      <List>
        {records.map((x) => (
          <ListItem key={x.id} icon={<Users size={18} />} tone="neutral" title={`${plus(x.type) ? '+' : '−'}${formatNumber(x.count, 0)} ekor`} subtitle={`${formatDateShort(x.date)} · ${labelOf(STOCK_TYPES, x.type)}`} onClick={() => s.setSelected(x)} chevron={false} />
        ))}
      </List>
      <RecordSheet title="Perubahan populasi" open={!!r} onClose={() => s.setSelected(null)} onEdit={() => (s.setEditing(r), s.setSelected(null))} onDelete={() => deleteRecord('stock', r!.id)} deleteMessage="Catatan perubahan populasi ini akan dihapus.">
        {r && <Rows rows={[['Tanggal', formatDate(r.date)], ['Jenis', labelOf(STOCK_TYPES, r.type)], ['Jumlah', formatEkor(r.count)], ['Catatan', r.notes]]} />}
      </RecordSheet>
      <StockForm open={!!s.editing} onClose={() => s.setEditing(null)} cycleId={cycleId} record={s.editing ?? undefined} />
    </>
  );
}
