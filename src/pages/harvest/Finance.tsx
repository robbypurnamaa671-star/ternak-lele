import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowDownCircle, ArrowUpCircle, Download, FileText, Info, Pencil, Plus, Trash2, Wallet } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Banner, Button, Card, Chips, EmptyState, IconButton, KV, List, ListItem, Section, StatCard } from '../../components/ui';
import { DateField } from '../../components/form';
import { Sheet, ConfirmDialog } from '../../components/Sheet';
import { Chart } from '../../components/Chart';
import { TransactionForm } from '../../forms/FinanceForms';
import { CyclePicker, PondPicker } from '../../forms/CyclePicker';
import { db } from '../../db/db';
import { COST_KINDS, EXPENSE_CATEGORIES, INCOME_CATEGORIES, labelOf } from '../../constants/options';
import type { ExpenseRecord, IncomeRecord } from '../../models/types';
import { deleteExpense, deleteIncome } from '../../services/finance';
import { transactionsCsv, csvFileName } from '../../services/csv';
import { exportTextFile } from '../../services/files';
import { useAutoOpen } from '../../hooks/useAutoOpen';
import { useNameMaps } from '../../hooks/data';
import { addDays, formatDate, formatDateShort, MONTHS_SHORT, monthKey, today } from '../../utils/dates';
import { formatRupiah, formatRupiahShort } from '../../utils/format';
import { toast, toastError } from '../../utils/toast';

type Period = 'bulan' | '3bulan' | 'tahun' | 'semua' | 'kustom';
type Tx = { type: 'expense'; rec: ExpenseRecord } | { type: 'income'; rec: IncomeRecord };

function periodRange(p: Period, from: string, to: string): [string, string] {
  const t = today();
  if (p === 'bulan') return [t.slice(0, 8) + '01', t];
  if (p === '3bulan') return [addDays(t, -89), t];
  if (p === 'tahun') return [t.slice(0, 5) + '01-01', t];
  if (p === 'kustom') return [from || '0000-01-01', to || '9999-12-31'];
  return ['0000-01-01', '9999-12-31'];
}

export default function Finance() {
  const navigate = useNavigate();
  const [open, setOpen] = useAutoOpen();
  const [period, setPeriod] = useState<Period>('bulan');
  const [from, setFrom] = useState(addDays(today(), -30));
  const [to, setTo] = useState(today());
  const [pondId, setPondId] = useState('');
  const [cycleId, setCycleId] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'expense' | 'income'>('all');
  const [selected, setSelected] = useState<Tx | null>(null);
  const [editing, setEditing] = useState<Tx | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const [newType, setNewType] = useState<'expense' | 'income'>('expense');
  const names = useNameMaps();

  const expenses = useLiveQuery(() => db.expenses.toArray(), []);
  const incomes = useLiveQuery(() => db.incomes.toArray(), []);

  const [start, end] = periodRange(period, from, to);
  const match = (r: { date: string; pondId?: string; cycleId?: string }) => (!pondId || r.pondId === pondId) && (!cycleId || r.cycleId === cycleId);
  const scopedEx = useMemo(() => (expenses ?? []).filter(match), [expenses, pondId, cycleId]); // eslint-disable-line react-hooks/exhaustive-deps
  const scopedIn = useMemo(() => (incomes ?? []).filter(match), [incomes, pondId, cycleId]); // eslint-disable-line react-hooks/exhaustive-deps
  const inRange = (r: { date: string }) => r.date >= start && r.date <= end;
  const ex = scopedEx.filter(inRange);
  const inc = scopedIn.filter(inRange);

  const totalEx = ex.reduce((s, e) => s + e.amount, 0);
  const totalIn = inc.reduce((s, i) => s + i.amount, 0);
  const inv = ex.filter((e) => e.kind === 'investasi').reduce((s, e) => s + e.amount, 0);
  const op = totalEx - inv;

  const txs: Tx[] = useMemo(() => {
    const list: Tx[] = [];
    if (typeFilter !== 'income') list.push(...ex.map((rec) => ({ type: 'expense' as const, rec })));
    if (typeFilter !== 'expense') list.push(...inc.map((rec) => ({ type: 'income' as const, rec })));
    return list.sort((a, b) => b.rec.date.localeCompare(a.rec.date) || b.rec.createdAt - a.rec.createdAt);
  }, [ex, inc, typeFilter]);

  const byCategory = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of ex) m.set(e.category, (m.get(e.category) ?? 0) + e.amount);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [ex]);

  // Arus kas 6 bulan terakhir (mengikuti filter kolam/siklus)
  const cash = useMemo(() => {
    const months: string[] = [];
    const d = new Date();
    for (let i = 5; i >= 0; i--) {
      const x = new Date(d.getFullYear(), d.getMonth() - i, 1);
      months.push(`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`);
    }
    const inData = months.map((m) => scopedIn.filter((r) => monthKey(r.date) === m).reduce((s, r) => s + r.amount, 0));
    const exData = months.map((m) => scopedEx.filter((r) => monthKey(r.date) === m).reduce((s, r) => s + r.amount, 0));
    return {
      labels: months.map((m) => `${MONTHS_SHORT[Number(m.slice(5)) - 1]} ${m.slice(2, 4)}`),
      series: [
        { label: 'Pemasukan', data: inData, color: '#176B45' },
        { label: 'Pengeluaran', data: exData, color: '#D95C52' },
      ],
      any: inData.some((x) => x > 0) || exData.some((x) => x > 0),
    };
  }, [scopedEx, scopedIn]);

  const exportCsv = async () => {
    try {
      const r = await exportTextFile(csvFileName('transaksi'), await transactionsCsv(), 'text/csv');
      if (r === 'downloaded') toast('File CSV diunduh');
    } catch (e) {
      toastError(e, 'Gagal mengekspor CSV');
    }
  };

  const remove = async () => {
    if (!selected) return;
    try {
      if (selected.type === 'expense') await deleteExpense(selected.rec.id);
      else await deleteIncome(selected.rec.id);
      toast('Transaksi dihapus');
      setConfirmDel(false);
      setSelected(null);
    } catch (e) {
      toastError(e);
    }
  };

  const add = (t: 'expense' | 'income') => {
    setNewType(t);
    setOpen(true);
  };

  const sel = selected?.rec;
  const linkedHarvest = selected?.type === 'income' && !!selected.rec.harvestId;
  const seedLinked = selected?.type === 'expense' && selected.rec.source === 'benih_siklus';

  return (
    <div className="stack">
      <PageHeader
        title="Keuangan"
        subtitle="Pemasukan, pengeluaran, dan laba"
        back="/panen"
        actions={
          <IconButton label="Ekspor CSV" onClick={exportCsv}>
            <Download size={20} />
          </IconButton>
        }
      />

      <Chips
        options={[
          { value: 'bulan', label: 'Bulan ini' },
          { value: '3bulan', label: '90 hari' },
          { value: 'tahun', label: 'Tahun ini' },
          { value: 'semua', label: 'Semua' },
          { value: 'kustom', label: 'Pilih tanggal' },
        ]}
        value={period}
        onChange={(v) => setPeriod(v as Period)}
      />
      {period === 'kustom' && (
        <div className="grid-2">
          <DateField label="Dari" value={from} onChange={setFrom} max={to} />
          <DateField label="Sampai" value={to} onChange={setTo} min={from} />
        </div>
      )}
      <div className="grid-2">
        <PondPicker value={pondId} onChange={setPondId} optional label="Kolam" placeholder="Semua kolam" />
        <CyclePicker value={cycleId} onChange={setCycleId} optional includeAll label="Siklus" placeholder="Semua siklus" />
      </div>

      <Card className="card-hero">
        <div className="small" style={{ opacity: 0.85 }}>
          {totalIn - totalEx >= 0 ? 'Laba periode ini' : 'Rugi periode ini'}
        </div>
        <div className="title-xl num">{formatRupiah(totalIn - totalEx)}</div>
        <div className="small mt-1" style={{ opacity: 0.85 }}>
          {period === 'semua' ? 'Semua waktu' : `${formatDate(start === '0000-01-01' ? undefined : start, { short: true })} – ${formatDate(end === '9999-12-31' ? undefined : end, { short: true })}`}
        </div>
      </Card>
      <div className="grid-2">
        <StatCard icon={<ArrowDownCircle size={17} />} label="Pemasukan" value={formatRupiah(totalIn)} sub={`${inc.length} transaksi`} />
        <StatCard icon={<ArrowUpCircle size={17} />} label="Pengeluaran" value={formatRupiah(totalEx)} sub={`${ex.length} transaksi`} tone="danger" />
        <StatCard icon={<Wallet size={17} />} label="Operasional" value={formatRupiah(op)} tone="warning" />
        <StatCard icon={<Wallet size={17} />} label="Investasi" value={formatRupiah(inv)} tone="water" />
      </div>

      <div className="grid-2">
        <Button variant="soft" icon={<Plus size={18} />} onClick={() => add('income')}>
          Pemasukan
        </Button>
        <Button variant="danger-soft" icon={<Plus size={18} />} onClick={() => add('expense')}>
          Pengeluaran
        </Button>
      </div>

      {cash.any && (
        <Section title="Arus kas 6 bulan terakhir">
          <Card>
            <Chart type="bar" labels={cash.labels} series={cash.series} unit="Rp" legend />
            <div className="tiny subtle mt-2">Mengikuti filter kolam dan siklus.</div>
          </Card>
        </Section>
      )}

      {byCategory.length > 0 && (
        <Section title="Pengeluaran per kategori">
          <Card>
            {byCategory.map(([cat, amt]) => (
              <div key={cat} className="kv">
                <span className="k">{labelOf(EXPENSE_CATEGORIES, cat as ExpenseRecord['category'])}</span>
                <span className="v num">
                  {formatRupiah(amt)} <span className="tiny subtle">({Math.round((amt / totalEx) * 100)}%)</span>
                </span>
              </div>
            ))}
          </Card>
        </Section>
      )}

      <Banner tone="neutral" icon={<Info size={18} />}>
        Biaya pakan dari catatan pemberian pakan adalah <b>perkiraan pemakaian</b> dan tidak dihitung otomatis di sini agar tidak tercatat ganda. Catat pembelian pakan sebagai pengeluaran.
      </Banner>

      <Section title="Transaksi">
        <Chips
          options={[
            { value: 'all', label: 'Semua' },
            { value: 'income', label: 'Pemasukan' },
            { value: 'expense', label: 'Pengeluaran' },
          ]}
          value={typeFilter}
          onChange={(v) => setTypeFilter(v as typeof typeFilter)}
        />
        <div className="mt-2">
          {txs.length === 0 ? (
            <EmptyState icon={<Wallet size={26} />} title="Belum ada transaksi" message="Belum ada transaksi pada periode dan filter ini." />
          ) : (
            <List>
              {txs.map((t) => (
                <ListItem
                  key={t.rec.id}
                  icon={t.type === 'income' ? <ArrowDownCircle size={18} /> : <ArrowUpCircle size={18} />}
                  tone={t.type === 'income' ? undefined : 'danger'}
                  title={t.rec.description || (t.type === 'income' ? labelOf(INCOME_CATEGORIES, t.rec.category) : labelOf(EXPENSE_CATEGORIES, t.rec.category))}
                  subtitle={[formatDateShort(t.rec.date), t.type === 'income' ? labelOf(INCOME_CATEGORIES, t.rec.category) : labelOf(EXPENSE_CATEGORIES, t.rec.category), t.rec.cycleId ? names?.cycle.get(t.rec.cycleId)?.name : null].filter(Boolean).join(' · ')}
                  right={
                    <span className={`small bold num ${t.type === 'income' ? 'text-primary' : 'text-danger'}`}>
                      {t.type === 'income' ? '+' : '−'}
                      {formatRupiahShort(t.rec.amount)}
                    </span>
                  }
                  onClick={() => setSelected(t)}
                  chevron={false}
                />
              ))}
            </List>
          )}
        </div>
      </Section>

      <Card tight onClick={() => navigate('/backup')}>
        <div className="row small">
          <FileText size={18} className="text-primary" /> <span className="grow">Ekspor laporan CSV (transaksi, panen, siklus)</span>
        </div>
      </Card>

      <Sheet
        open={!!selected && !editing}
        onClose={() => setSelected(null)}
        title={selected?.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
        footer={
          <div className="row">
            <Button variant="danger-soft" icon={<Trash2 size={18} />} onClick={() => setConfirmDel(true)}>
              Hapus
            </Button>
            <Button block icon={<Pencil size={18} />} onClick={() => setEditing(selected)}>
              Edit
            </Button>
          </div>
        }
      >
        {selected && sel && (
          <div>
            <KV k="Tanggal" v={formatDate(sel.date, { weekday: true })} />
            <KV k="Nominal" v={<b>{formatRupiah(sel.amount)}</b>} />
            <KV k="Kategori" v={selected.type === 'income' ? labelOf(INCOME_CATEGORIES, selected.rec.category) : labelOf(EXPENSE_CATEGORIES, selected.rec.category)} />
            {selected.type === 'expense' && <KV k="Sifat biaya" v={labelOf(COST_KINDS, selected.rec.kind)} />}
            {sel.description && <KV k="Keterangan" v={sel.description} />}
            {sel.pondId && <KV k="Kolam" v={names?.pond.get(sel.pondId)?.name ?? '—'} />}
            {sel.cycleId && <KV k="Siklus" v={names?.cycle.get(sel.cycleId)?.name ?? '—'} />}
            {linkedHarvest && <p className="tiny subtle mt-2">Tercatat otomatis dari catatan panen. Mengubah nominal di sini tidak mengubah catatan panen.</p>}
            {seedLinked && <p className="tiny subtle mt-2">Tercatat otomatis dari pembelian benih pada siklus.</p>}
          </div>
        )}
      </Sheet>
      <ConfirmDialog
        open={confirmDel}
        title="Hapus transaksi ini?"
        message={linkedHarvest ? 'Catatan panen tetap ada, tetapi tidak lagi terhubung ke pemasukan ini.' : 'Transaksi akan dihapus permanen.'}
        confirmLabel="Hapus"
        danger
        onConfirm={remove}
        onCancel={() => setConfirmDel(false)}
      />
      <TransactionForm
        open={open || !!editing}
        onClose={() => {
          setOpen(false);
          if (editing) setSelected(null);
          setEditing(null);
        }}
        initialType={editing?.type ?? newType}
        expense={editing?.type === 'expense' ? editing.rec : undefined}
        income={editing?.type === 'income' ? editing.rec : undefined}
        cycleId={cycleId || undefined}
      />
    </div>
  );
}
