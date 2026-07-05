import { useState, useEffect } from 'react';
import { reportsApi, triggerDownload } from '../api';
import { academicsApi } from '../../academics/api';
import { useToast } from '../../../components/Toast';
import DatePicker from '../../../components/ui/DatePicker';
import Card from '../../../components/ui/Card';
import PageHeader from '../../../components/ui/PageHeader';
import Button from '../../../components/ui/Button';
import { formatDivisionLabel } from '../../../utils/formatters';

export default function ReportsPage() {
  const { showToast } = useToast();
  const [subjects, setSubjects] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [filters, setFilters] = useState({ subjectId: '', divisionId: '', from: '', to: '' });
  const [downloading, setDownloading] = useState('');

  useEffect(() => {
    academicsApi.listSubjects().then(({ data }) => setSubjects(data.data));
    academicsApi.listDivisions().then(({ data }) => setDivisions(data.data));
  }, []);

  const cleanFilters = () => Object.fromEntries(Object.entries(filters).filter(([, v]) => v));

  const handleDownload = async (type, format) => {
    const key = `${type}-${format}`;
    setDownloading(key);
    try {
      const params = { ...cleanFilters(), format };
      const { data } = type === 'attendance'
        ? await reportsApi.downloadAttendanceReport(params)
        : await reportsApi.downloadPercentageReport(params);
      triggerDownload(data, `${type}-report.${format}`);
      showToast('Report downloaded');
    } catch {
      showToast('Failed to generate report', 'error');
    } finally {
      setDownloading('');
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl">
      <PageHeader title="Reports" description="Export attendance records or percentages in your preferred format." />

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
            <label className="block text-xs text-ink-muted mb-1">From date</label>
            <DatePicker value={filters.from} onChange={(val) => setFilters({ ...filters, from: val })} />
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1">To date</label>
            <DatePicker value={filters.to} onChange={(val) => setFilters({ ...filters, to: val })} />
          </div>
        </div>
      </Card>

      <Card className="mb-6">
        <h2 className="font-semibold mb-1">Attendance Report</h2>
        <p className="text-ink-muted text-sm mb-4">Raw day-by-day attendance records matching the filters above.</p>
        <div className="flex gap-3 flex-wrap">
          {['csv', 'xlsx', 'pdf'].map((fmt) => (
            <Button key={fmt} onClick={() => handleDownload('attendance', fmt)} disabled={downloading === `attendance-${fmt}`}>
              {downloading === `attendance-${fmt}` ? 'Generating…' : `Export ${fmt.toUpperCase()}`}
            </Button>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="font-semibold mb-1">Percentage Report</h2>
        <p className="text-ink-muted text-sm mb-4">Per-student attendance percentages matching the filters above.</p>
        <div className="flex gap-3 flex-wrap">
          {['csv', 'xlsx', 'pdf'].map((fmt) => (
            <Button key={fmt} onClick={() => handleDownload('percentage', fmt)} disabled={downloading === `percentage-${fmt}`}>
              {downloading === `percentage-${fmt}` ? 'Generating…' : `Export ${fmt.toUpperCase()}`}
            </Button>
          ))}
        </div>
      </Card>
    </div>
  );
}