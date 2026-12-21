import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookOpen, Calculator, DatabaseBackup, Info, NotebookPen, Pencil, Settings, ShieldCheck, Wallet } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Button, Card, KV, List, ListItem, Section } from '../../components/ui';
import { ProfileForm } from '../../forms/ProfileForm';
import { db } from '../../db/db';
import { useProfile } from '../../hooks/data';
import { EXPERIENCE, SCALES, labelOf } from '../../constants/options';
import { ACTIVE_STATUSES } from '../../constants/options';
import { ARTICLES } from '../../content';
import { formatDate, formatTimestamp } from '../../utils/dates';
import { formatKg, formatNumber, formatRupiah } from '../../utils/format';
import { useSettings } from '../../utils/settings';

function useStats() {
  return useLiveQuery(async () => {
    const [ponds, cycles, harvests, feedings, expenses, incomes, learning, calc, journal, samplings] = await Promise.all([
      db.ponds.toArray(),
      db.cycles.toArray(),
      db.harvests.toArray(),
      db.feedings.toArray(),
      db.expenses.toArray(),
      db.incomes.toArray(),
      db.learning.toArray(),
      db.calcHistory.count(),
      db.journal.count(),
      db.samplings.count(),
    ]);
    const firstDate = [...cycles.map((c) => c.startDate), ...feedings.map((f) => f.date)].sort()[0];
    return {
      ponds: ponds.filter((p) => !p.archived).length,
      pondsArchived: ponds.filter((p) => p.archived).length,
      cycles: cycles.length,
      active: cycles.filter((c) => ACTIVE_STATUSES.includes(c.status)).length,
      finished: cycles.filter((c) => c.status === 'selesai').length,
      harvestKg: harvests.reduce((s, h) => s + h.totalWeightKg, 0),
      harvestCount: harvests.length,
      feedKg: feedings.reduce((s, f) => s + f.amountKg, 0),
      expense: expenses.reduce((s, e) => s + e.amount, 0),
      income: incomes.reduce((s, i) => s + i.amount, 0),
      read: learning.filter((l) => l.readAt).length,
      calc,
      journal,
      samplings,
      firstDate,
    };
  }, []);
}

export default function Profile() {
  const navigate = useNavigate();
  const profile = useProfile();
  const stats = useStats();
  const settings = useSettings();
  const [edit, setEdit] = useState(false);
  const name = profile?.farmerName || 'Peternak';
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="stack">
      <PageHeader title="Profil" back={false} />
      <Card>
        <div className="row">
          <div
            aria-hidden="true"
            style={{ width: 56, height: 56, borderRadius: 18, background: 'var(--primary)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 20, flexShrink: 0 }}
          >
            {initials || 'P'}
          </div>
          <div className="grow" style={{ minWidth: 0 }}>
            <div className="title truncate">{name}</div>
            {profile?.businessName && <div className="small truncate">{profile.businessName}</div>}
            {profile?.location && <div className="small subtle truncate">{profile.location}</div>}
          </div>
          <Button variant="soft" size="sm" icon={<Pencil size={16} />} onClick={() => setEdit(true)}>
            Ubah
          </Button>
        </div>
        {profile && (
          <div className="mt-3">
            <KV k="Pengalaman" v={labelOf(EXPERIENCE, profile.experience)} />
            <KV k="Skala usaha" v={labelOf(SCALES, profile.scale)} />
            {profile.notes && <KV k="Catatan" v={profile.notes} />}
          </div>
        )}
        <div className="row tiny subtle mt-2">
          <ShieldCheck size={14} /> Tanpa akun. Profil hanya tersimpan di perangkat ini.
        </div>
      </Card>

      <Section title="Statistik penggunaan">
        {stats && (
          <Card>
            <KV k="Kolam aktif" v={`${stats.ponds}${stats.pondsArchived ? ` (+${stats.pondsArchived} diarsipkan)` : ''}`} />
            <KV k="Siklus budidaya" v={`${stats.cycles} total · ${stats.active} berjalan · ${stats.finished} selesai`} />
            <KV k="Total panen" v={`${formatKg(stats.harvestKg, 1)} (${stats.harvestCount} kali)`} />
            <KV k="Total pakan tercatat" v={formatKg(stats.feedKg, 1)} />
            <KV k="Total pemasukan" v={formatRupiah(stats.income)} />
            <KV k="Total pengeluaran" v={formatRupiah(stats.expense)} />
            <KV k="Sampling" v={`${formatNumber(stats.samplings, 0)} kali`} />
            <KV k="Materi dibaca" v={`${stats.read} dari ${ARTICLES.length}`} />
            <KV k="Catatan jurnal" v={formatNumber(stats.journal, 0)} />
            <KV k="Perhitungan tersimpan" v={formatNumber(stats.calc, 0)} />
            {stats.firstDate && <KV k="Data pertama" v={formatDate(stats.firstDate)} />}
          </Card>
        )}
      </Section>

      <List>
        <ListItem icon={<Settings size={19} />} title="Pengaturan" subtitle="Tema, satuan, notifikasi, batas kualitas air" onClick={() => navigate('/pengaturan')} />
        <ListItem
          icon={<DatabaseBackup size={19} />}
          tone="water"
          title="Backup, restore & ekspor"
          subtitle={settings.lastBackupAt ? `Backup terakhir: ${formatTimestamp(settings.lastBackupAt)}` : 'Belum pernah backup'}
          onClick={() => navigate('/backup')}
        />
        <ListItem icon={<Wallet size={19} />} title="Keuangan" onClick={() => navigate('/keuangan')} />
        <ListItem icon={<Calculator size={19} />} title="Kalkulator" onClick={() => navigate('/kalkulator')} />
        <ListItem icon={<NotebookPen size={19} />} title="Jurnal budidaya" onClick={() => navigate('/budidaya/jurnal')} />
        <ListItem icon={<BookOpen size={19} />} title="Materi belajar" onClick={() => navigate('/belajar')} />
        <ListItem icon={<Info size={19} />} tone="neutral" title="Tentang aplikasi" subtitle="Sumber referensi, privasi, versi" onClick={() => navigate('/tentang')} />
      </List>

      {profile && <ProfileForm open={edit} onClose={() => setEdit(false)} profile={profile} />}
    </div>
  );
}
