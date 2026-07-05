import { useState, useEffect } from 'react';
import { historyApi } from '../api';
import { academicsApi } from '../../academics/api';
import { useConfirm } from '../../../components/ConfirmDialog';
import { useToast } from '../../../components/Toast';
import DatePicker from '../../../components/ui/DatePicker';
import Card from '../../../components/ui/Card';
import PageHeader from '../../../components/ui/PageHeader';
import EmptyState from '../../../components/ui/EmptyState';
import { History } from 'lucide-react';
import { formatDivisionLabel } from '../../../utils/formatters';

export default function HistoryPage() {
  const [records, setRecords] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [filters, setFilters] = useState({ subjectId: '', divisionId: '', status: '', from: '', to: '' });
  const [loading, setLoading] = useState(true);
  const { confirm } = useConfirm();
  const { showToast } = useToast();

  useEffect(() => {
    academicsApi.listSubjects().then(({ data }) => setSubjects(data.data));
    academicsApi.listDivisions().then(({ data }) => setDivisions(data.data));
  }, []);

  const refresh = async () => {
    setLoading(true);
    const cleanFilters = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    const { data } = await historyApi.query(cleanFilters);
    setRecords(data.data);
    setLoading(false);
  };

  useEffect(() => { refresh(); }, [filters]);

  const handleDelete = async (recordId) => {
    const ok = await confirm({
      title: 'Move to recycle bin?',
      message: 'You can restore this record later from the Recycle Bin.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    await historyApi.softDelete(recordId);
    showToast('Moved to recycle bin');
    refresh();
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl">
      <PageHeader title="Attendance History" description="Search and review past attendance records." />

      <Card className="mb-6">
        <div className="flex gap-4 flex-wrap items-end">
          <div>
            <label className="block text-xs text-ink-muted mb-1">Subject</label>
            <select value={filters.subjectId} onChange={(e) => setFilters({ ...filters, subjectId: e.target.value })}
              className="px-3 py-2 border border-border rounded-lg bg-paper text-ink text-sm">
              <option value="">All Subjects</option>
              {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1">Division</label>
            <select value={filters.divisionId} onChange={(e) => setFilters({ ...filters, divisionId: e.target.value })}
              className="px-3 py-2 border border-border rounded-lg bg-paper text-ink text-sm">
              <option value="">All Divisions</option>
              {divisions.map((d) => <option key={d._id} value={d._id}>{formatDivisionLabel(d)}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1">Status</label>
            <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="px-3 py-2 border border-border rounded-lg bg-paper text-ink text-sm">
              <option value="">All Statuses</option>
              {['present', 'absent', 'late', 'leave', 'medical', 'sports', 'other'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1">From date</label>
            <DatePicker value={filters.from} onChange={(val) => setFilters({ ...filters, from: val })} />
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1">To date</label>
            <DatePicker value={filters.to} onChange={(val) => setFilters({ ...filters, to: val })} />
          </div>
        </div>
      </Card>

      {loading ? (
        <p className="text-ink-muted text-sm">Loading...</p>
      ) : records.length === 0 ? (
        <Card>
          <EmptyState
            icon={History}
            title="No records match these filters"
            description="Try widening your date range or clearing a filter."
          />
        </Card>
      ) : (
        <div className="overflow-x-auto border border-border rounded-xl">
          <table className="w-full text-sm">
            <thead className="bg-accent-soft">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Date</th>
                <th className="text-left px-4 py-3 font-medium">Student</th>
                <th className="text-left px-4 py-3 font-medium">Subject</th>
                <th className="text-left px-4 py-3 font-medium">Division</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r._id} className="border-t border-border">
                  <td className="px-4 py-3">{new Date(r.date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{r.studentId?.name}</td>
                  <td className="px-4 py-3">{r.subjectId?.name}</td>
                  <td className="px-4 py-3">{r.divisionId?.name}</td>
                  <td className="px-4 py-3 capitalize">{r.status}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleDelete(r._id)} className="text-absent text-xs font-medium">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}