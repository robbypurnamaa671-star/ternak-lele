import { useEffect, useState } from 'react';
import { Sheet, ConfirmDialog } from '../components/Sheet';
import { Button, Segmented } from '../components/ui';
import { DateField, MoneyField, SelectField, TextField } from '../components/form';
import { CyclePicker, PondPicker } from './CyclePicker';
import { COST_KINDS, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants/options';
import type { CostKind, ExpenseCategory, ExpenseRecord, IncomeCategory, IncomeRecord } from '../models/types';
import { saveExpense, saveIncome } from '../services/finance';
import { useSubmit } from '../hooks/useSubmit';
import { today } from '../utils/dates';
import { moneyToInput, parseNumber } from '../utils/format';

export function TransactionForm({
  open,
  onClose,
  expense,
  income,
  initialType = 'expense',
  cycleId,
}: {
  open: boolean;
  onClose: () => void;
  expense?: ExpenseRecord;
  income?: IncomeRecord;
  initialType?: 'expense' | 'income';
  cycleId?: string;
}) {
  const editing = expense ?? income;
  const [type, setType] = useState<'expense' | 'income'>(initialType);
  const [date, setDate] = useState(today());
  const [amount, setAmount] = useState('');
  const [expCat, setExpCat] = useState<ExpenseCategory>('pakan');
  const [incCat, setIncCat] = useState<IncomeCategory>('penjualan_lele');
  const [kind, setKind] = useState<CostKind>('operasional');
  const [description, setDescription] = useState('');
  const [pond, setPond] = useState('');
  const [cycle, setCycle] = useState('');
  const { busy, errors, duplicate, clearDuplicate, run } = useSubmit();

  useEffect(() => {
    if (!open) return;
    setType(income ? 'income' : expense ? 'expense' : initialType);
    setDate(editing?.date ?? today());
    setAmount(moneyToInput(editing?.amount));
    setExpCat(expense?.category ?? 'pakan');
    setIncCat(income?.category ?? 'penjualan_lele');
    setKind(expense?.kind ?? 'operasional');
    setDescription(editing?.description ?? '');
    setPond(editing?.pondId ?? '');
    setCycle(editing?.cycleId ?? cycleId ?? '');
  }, [open, expense, income, editing, initialType, cycleId]);

  const pickCategory = (c: ExpenseCategory) => {
    setExpCat(c);
    if (!expense) setKind(EXPENSE_CATEGORIES.find((x) => x.value === c)?.defaultKind ?? 'operasional');
  };

  const doSave = (allowDuplicate: boolean) =>
    run(async () => {
      const base = { date, amount: parseNumber(amount) as number, description, pondId: pond || undefined, cycleId: cycle || undefined };
      if (type === 'expense') await saveExpense({ ...base, category: expCat, kind }, expense?.id, allowDuplicate);
      else await saveIncome({ ...base, category: incCat }, income?.id, allowDuplicate);
      onClose();
    }, editing ? 'Transaksi diperbarui' : type === 'expense' ? 'Pengeluaran dicatat' : 'Pemasukan dicatat');

  return (
    <>
      <Sheet open={open} onClose={onClose} title={editing ? 'Edit transaksi' : 'Tambah transaksi'} full footer={<Button block onClick={() => doSave(false)} loading={busy}>Simpan transaksi</Button>}>
        <div className="stack">
          {!editing && (
            <Segmented
              options={[
                { value: 'expense', label: 'Pengeluaran' },
                { value: 'income', label: 'Pemasukan' },
              ]}
              value={type}
              onChange={(v) => setType(v as 'expense' | 'income')}
            />
          )}
          <MoneyField label="Nominal" required value={amount} onChange={setAmount} error={errors.amount} />
          <DateField label="Tanggal" required value={date} onChange={setDate} error={errors.date} />
          {type === 'expense' ? (
            <>
              <SelectField label="Kategori" value={expCat} onChange={pickCategory} options={EXPENSE_CATEGORIES} />
              <SelectField label="Sifat biaya" value={kind} onChange={setKind} options={COST_KINDS} />
            </>
          ) : (
            <SelectField label="Kategori" value={incCat} onChange={setIncCat} options={INCOME_CATEGORIES} />
          )}
          <TextField label="Keterangan" value={description} onChange={setDescription} placeholder={type === 'expense' ? 'Contoh: Pelet 2 karung' : 'Contoh: Jual 50 kg ke warung'} maxLength={200} />
          <CyclePicker value={cycle} onChange={setCycle} optional includeAll label="Siklus (opsional)" />
          {!cycle && <PondPicker value={pond} onChange={setPond} optional label="Kolam (opsional)" />}
          <div className="small subtle">Hubungkan ke siklus agar muncul di laporan per siklus. Biaya investasi (kolam, peralatan) sebaiknya tidak dihubungkan ke satu siklus saja.</div>
        </div>
      </Sheet>
      <ConfirmDialog
        open={!!duplicate}
        title="Transaksi mungkin ganda"
        message={`${duplicate} Tetap simpan?`}
        confirmLabel="Tetap simpan"
        onCancel={clearDuplicate}
        onConfirm={() => {
          clearDuplicate();
          doSave(true);
        }}
      />
    </>
  );
}
