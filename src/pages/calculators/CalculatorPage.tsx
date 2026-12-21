import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { AlertTriangle, Calculator, Download, History, RotateCcw, Save, Trash2 } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Banner, Button, Card, EmptyState, IconButton, List, ListItem, Section } from '../../components/ui';
import { MoneyField, NumberField, SelectField, TextField } from '../../components/form';
import { Sheet, ConfirmDialog } from '../../components/Sheet';
import { calculatorById, initialValues, type Values } from '../../calculators/definitions';
import { db } from '../../db/db';
import { useAllCycleSummaries, usePonds } from '../../hooks/data';
import { clearCalculations, deleteCalculation, saveCalculation } from '../../services/calcHistory';
import { formatTimestamp } from '../../utils/dates';
import { toast, toastError } from '../../utils/toast';

export default function CalculatorPage() {
  const { calcId = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const def = calculatorById(calcId);
  const [values, setValues] = useState<Values>(() => (def ? initialValues(def) : {}));
  const [title, setTitle] = useState('');
  const [saveOpen, setSaveOpen] = useState(false);
  const [prefillOpen, setPrefillOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const history = useLiveQuery(() => db.calcHistory.where('calcId').equals(calcId).reverse().sortBy('createdAt'), [calcId]);
  const summaries = useAllCycleSummaries();
  const ponds = usePonds();

  useEffect(() => {
    if (def) setValues(initialValues(def));
  }, [def]);

  // Membuka perhitungan dari riwayat (?riwayat=id)
  const historyId = params.get('riwayat');
  useEffect(() => {
    if (!historyId || !def) return;
    db.calcHistory.get(historyId).then((h) => {
      if (h) setValues({ ...initialValues(def), ...Object.fromEntries(Object.entries(h.inputs).map(([k, v]) => [k, String(v)])) });
      setParams({}, { replace: true });
    });
  }, [historyId, def, setParams]);

  const output = useMemo(() => (def ? def.compute(values) : null), [def, values]);

  if (!def)
    return (
      <div className="stack">
        <PageHeader title="Kalkulator" back="/kalkulator" />
        <EmptyState icon={<Calculator size={26} />} title="Kalkulator tidak ditemukan" />
      </div>
    );

  const set = (k: string) => (v: string) => setValues((s) => ({ ...s, [k]: v }));
  const visible = def.fields.filter((f) => !f.when || f.when(values));
  const activeCycles = (summaries ?? []).filter((s) => s.data.cycle.status !== 'dibatalkan');

  const save = async () => {
    if (!output) return;
    try {
      const inputs: Record<string, string> = {};
      for (const f of visible) if (values[f.key]) inputs[f.key] = values[f.key];
      await saveCalculation({ calcId: def.id, title: title.trim() || def.title, inputs, summary: output.rows.map((r) => ({ label: r.label, value: r.value })) });
      toast('Perhitungan disimpan');
      setSaveOpen(false);
      setTitle('');
    } catch (e) {
      toastError(e);
    }
  };

  const prefill = (cycleId: string) => {
    const s = summaries?.find((x) => x.data.cycle.id === cycleId);
    if (!s || !def.fromCycle) return;
    const pond = ponds?.find((p) => p.id === s.data.cycle.pondId);
    const vals = def.fromCycle(s.summary, s.data.cycle, pond);
    setValues((cur) => {
      const next = { ...cur };
      for (const [k, v] of Object.entries(vals)) if (v) next[k] = v;
      return next;
    });
    setPrefillOpen(false);
    toast('Data siklus dimasukkan', 'Periksa kembali angkanya sebelum menghitung.', 'info');
  };

  return (
    <div className="stack">
      <PageHeader
        title={def.title}
        back="/kalkulator"
        actions={
          <IconButton label="Atur ulang" onClick={() => setValues(initialValues(def))}>
            <RotateCcw size={20} />
          </IconButton>
        }
      />
      <p className="small subtle" style={{ margin: 0 }}>
        {def.short}
      </p>
      {def.fromCycle && activeCycles.length > 0 && (
        <Button variant="soft" icon={<Download size={18} />} onClick={() => setPrefillOpen(true)}>
          Isi dari data siklus
        </Button>
      )}

      <Card>
        <div className="stack">
          {visible.map((f) => {
            const label = f.label;
            if (f.kind === 'select') return <SelectField key={f.key} label={label} hint={f.hint} value={values[f.key] ?? ''} onChange={set(f.key)} options={f.options ?? []} />;
            if (f.kind === 'money') return <MoneyField key={f.key} label={label} hint={f.hint} value={values[f.key] ?? ''} onChange={set(f.key)} />;
            return <NumberField key={f.key} label={label} hint={f.hint} value={values[f.key] ?? ''} onChange={set(f.key)} suffix={f.unit} integer={f.integer} />;
          })}
        </div>
      </Card>

      <Section title="Hasil">
        {output ? (
          <Card className="card-water">
            {output.rows
              .filter((r) => r.main)
              .map((r) => (
                <div key={r.label}>
                  <div className="small subtle">{r.label}</div>
                  <div className="result-big num">{r.value}</div>
                </div>
              ))}
            <div className="mt-2">
              {output.rows
                .filter((r) => !r.main)
                .map((r) => (
                  <div className="kv" key={r.label}>
                    <span className="k">{r.label}</span>
                    <span className="v num">{r.value}</span>
                  </div>
                ))}
            </div>
            {output.notes.map((t) => (
              <p className="tiny subtle mt-2" style={{ marginBottom: 0 }} key={t}>
                {t}
              </p>
            ))}
            <Button className="mt-3" block icon={<Save size={18} />} onClick={() => setSaveOpen(true)}>
              Simpan ke riwayat
            </Button>
          </Card>
        ) : (
          <Card flat>
            <div className="small subtle">Lengkapi isian di atas untuk melihat hasil.</div>
          </Card>
        )}
        {output?.warnings.map((w) => (
          <div className="mt-2" key={w}>
            <Banner tone="warning" icon={<AlertTriangle size={18} />}>
              {w}
            </Banner>
          </div>
        ))}
      </Section>

      <Section title="Rumus">
        <div className="formula">
          {def.formula.map((f) => (
            <div key={f}>{f}</div>
          ))}
        </div>
      </Section>
      <Section title="Asumsi & satuan">
        <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6 }} className="small">
          {def.assumptions.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </Section>
      <Section title="Penjelasan">
        <p className="small" style={{ margin: 0, lineHeight: 1.6 }}>
          {def.explanation}
        </p>
      </Section>

      <Section title="Riwayat perhitungan" action={history && history.length > 0 ? 'Hapus semua' : undefined} onAction={() => setConfirmClear(true)}>
        {!history || history.length === 0 ? (
          <Card flat>
            <div className="row small subtle">
              <History size={18} /> Belum ada perhitungan tersimpan untuk kalkulator ini.
            </div>
          </Card>
        ) : (
          <List>
            {history.map((h) => (
              <div className="list-item" key={h.id}>
                <button
                  type="button"
                  className="grow"
                  style={{ textAlign: 'left', background: 'none', border: 0, padding: 0, color: 'inherit', font: 'inherit', minWidth: 0 }}
                  onClick={() => {
                    setValues({ ...initialValues(def), ...Object.fromEntries(Object.entries(h.inputs).map(([k, v]) => [k, String(v)])) });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    toast('Input dimuat dari riwayat', undefined, 'info');
                  }}
                >
                  <span className="li-title" style={{ display: 'block' }}>
                    {h.title}
                  </span>
                  <span className="li-sub" style={{ display: 'block' }}>
                    {formatTimestamp(h.createdAt)} · {h.summary
                      .slice(0, 2)
                      .map((x) => `${x.label}: ${x.value}`)
                      .join(' · ')}
                  </span>
                </button>
                <IconButton label="Hapus perhitungan" onClick={() => deleteCalculation(h.id).catch(toastError)}>
                  <Trash2 size={17} />
                </IconButton>
              </div>
            ))}
          </List>
        )}
      </Section>

      <Sheet
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        title="Simpan perhitungan"
        footer={
          <Button block icon={<Save size={18} />} onClick={save}>
            Simpan
          </Button>
        }
      >
        <TextField label="Nama perhitungan (opsional)" value={title} onChange={setTitle} placeholder={`Misalnya: ${def.title} kolam 1`} maxLength={80} />
      </Sheet>

      <Sheet open={prefillOpen} onClose={() => setPrefillOpen(false)} title="Pilih siklus">
        <List>
          {activeCycles.map((s) => (
            <ListItem key={s.data.cycle.id} title={s.data.cycle.name} subtitle={s.summary.isActive ? 'Siklus aktif' : 'Siklus selesai'} onClick={() => prefill(s.data.cycle.id)} />
          ))}
        </List>
        <p className="tiny subtle mt-2">Data diambil dari catatan Anda (benih, sampling, pakan, panen, keuangan). Angka tetap bisa diubah.</p>
      </Sheet>

      <ConfirmDialog
        open={confirmClear}
        title="Hapus semua riwayat?"
        message={`Semua perhitungan tersimpan untuk ${def.title} akan dihapus.`}
        confirmLabel="Hapus"
        danger
        onConfirm={async () => {
          await clearCalculations(def.id).catch(toastError);
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}
