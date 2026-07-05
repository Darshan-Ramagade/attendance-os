import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { academicsApi } from '../api';
import { useConfirm } from '../../../components/ConfirmDialog';
import { useToast } from '../../../components/Toast';
import Card from '../../../components/ui/Card';
import PageHeader from '../../../components/ui/PageHeader';
import Button from '../../../components/ui/Button';
import EmptyState from '../../../components/ui/EmptyState';
import { Users } from 'lucide-react';

const YEAR_OPTIONS = ['FY', 'SY', 'TY', 'BTech'];
const YEAR_ORDER = { FY: 0, SY: 1, TY: 2, BTech: 3 };

export default function DivisionsPage() {
  const { confirm } = useConfirm();
  const { showToast } = useToast();
  const [divisions, setDivisions] = useState([]);
  const [form, setForm] = useState({ name: '', year: 'FY', department: '' });
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    const { data } = await academicsApi.listDivisions();



    
    const sorted = [...data.data].sort((a, b) => {
      const yearDiff = (YEAR_ORDER[a.year] ?? 99) - (YEAR_ORDER[b.year] ?? 99);
      return yearDiff !== 0 ? yearDiff : a.name.localeCompare(b.name);
    });
    setDivisions(sorted);
    setLoading(false);
  };

  useEffect(() => { refresh(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await academicsApi.createDivision(form);
    setForm({ name: '', year: 'FY', department: '' });
    showToast('Division added');
    refresh();
  };

  const handleDelete = async (id) => {
    const ok = await confirm({
      title: 'Delete this division?',
      message: 'This will not delete existing attendance history, but the division and its roster link will be removed.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    await academicsApi.deleteDivision(id);
    showToast('Division deleted');
    refresh();
  };

  // Group divisions by year so the page reads like a real academic structure
  const grouped = divisions.reduce((acc, d) => {
    const key = d.year || 'Other';
    acc[key] = acc[key] || [];
    acc[key].push(d);
    return acc;
  }, {});

  return (
    <div className="p-4 md:p-8 max-w-2xl">
      <PageHeader title="Divisions" description="Organize your classes by year and division (e.g. SY-A, TY-B)." />

      <Card className="mb-8">
        <h2 className="font-semibold mb-4">Add a Division</h2>
        <form onSubmit={handleSubmit} className="flex gap-3 flex-wrap items-end">
          <div>
            <label className="block text-xs text-ink-muted mb-1">Year</label>
            <select
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
              className="px-3 py-2 border border-border rounded-lg bg-paper text-ink text-sm"
            >
              {YEAR_OPTIONS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-[140px]">
            <label className="block text-xs text-ink-muted mb-1">Division name</label>
            <input
              placeholder="e.g. A, B, C" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-border rounded-lg bg-paper text-ink text-sm" required
            />
          </div>
          <Button type="submit">Add</Button>
        </form>
      </Card>

      {loading ? (
        <p className="text-ink-muted text-sm">Loading…</p>
      ) : divisions.length === 0 ? (
        <Card>
          <EmptyState icon={Users} title="No divisions yet" description="Add your first division above — e.g. SY-A." />
        </Card>
      ) : (
        YEAR_OPTIONS.filter((y) => grouped[y]?.length).map((year) => (
          <div key={year} className="mb-6">
            <h3 className="text-xs font-semibold text-ink-muted uppercase tracking-wide mb-2">{year}</h3>
            <div className="space-y-2">
              {grouped[year].map((d) => (
                <div key={d._id} className="flex justify-between items-center bg-surface border border-border rounded-lg px-4 py-3">
                  <span className="font-medium">{year} - {d.name}</span>
                  <div className="flex gap-4 items-center">
                    <Link to={`/divisions/${d._id}/roster`} className="text-accent text-sm">Manage Roster</Link>
                    <button onClick={() => handleDelete(d._id)} className="text-absent text-sm">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}