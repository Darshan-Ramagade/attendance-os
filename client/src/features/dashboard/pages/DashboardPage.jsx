import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { BookOpen, Users, ClipboardCheck, LayoutDashboard } from 'lucide-react';
import { dashboardApi } from '../api';
import PageHeader from '../../../components/ui/PageHeader';
import StatCard from '../../../components/ui/StatCard';
import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';

const STATUS_META = {
  present: { label: 'Present', color: 'bg-present' },
  absent: { label: 'Absent', color: 'bg-absent' },
  late: { label: 'Late', color: 'bg-late' },
  leave: { label: 'Leave', color: 'bg-neutral' },
  medical: { label: 'Medical', color: 'bg-neutral' },
  sports: { label: 'Sports', color: 'bg-neutral' },
  other: { label: 'Other', color: 'bg-neutral' },
};

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    dashboardApi.getSummary().then(({ data }) => setSummary(data.data));
  }, []);

  if (!summary) {
    return <div className="p-8 text-ink-muted text-sm">Loading dashboard…</div>;
  }

  const hasAnyData = summary.subjectCount > 0 || summary.divisionCount > 0;
  const statusEntries = Object.entries(summary.todaysStatusCounts || {});

  if (!hasAnyData) {
    return (
      <div className="p-8">
        <PageHeader title="Dashboard" description="A quick look at how things stand today." />
        <Card>
          <EmptyState
            icon={LayoutDashboard}
            title="Let's get you set up"
            description="Create your first subject to start tracking attendance."
            actionLabel="Create a subject"
            actionTo="/subjects"
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl">
      <PageHeader title="Dashboard" description="A quick look at how things stand today." />

      <div className="grid grid-cols-3 gap-4 mb-8">
        <StatCard icon={BookOpen} label="Subjects" value={summary.subjectCount} />
        <StatCard icon={Users} label="Divisions" value={summary.divisionCount} />
        <StatCard icon={ClipboardCheck} label="Sessions Today" value={summary.todaysSessions.length} accent />
      </div>

      <div className="grid grid-cols-3 gap-6 mb-8">
        <Card className="col-span-2">
          <h2 className="font-semibold mb-4">Today's Attendance</h2>
          {summary.todaysSessions.length === 0 ? (
            <EmptyState
              icon={ClipboardCheck}
              title="Nothing taken yet today"
              description="Mark today's attendance for one of your classes."
              actionLabel="Take Attendance"
              actionTo="/attendance"
            />
          ) : (
            <div className="space-y-2">
              {summary.todaysSessions.map((s) => (
                <div key={s.id} className="flex items-center justify-between border border-border rounded-lg px-4 py-3">
                  <span className="text-sm font-medium">{s.subject} <span className="text-ink-muted font-normal">· {s.division}</span></span>
                  <span className={`text-xs px-2 py-1 rounded-full ${s.finalized ? 'bg-present/15 text-present' : 'bg-late/15 text-late'}`}>
                    {s.finalized ? 'Finalized' : 'In progress'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h2 className="font-semibold mb-4">Today's Breakdown</h2>
          {statusEntries.length === 0 ? (
            <p className="text-ink-muted text-sm">No data yet.</p>
          ) : (
            <div className="space-y-3">
              {statusEntries.map(([status, count]) => (
                <div key={status} className="flex items-center gap-3">
                  <span className={`h-2.5 w-2.5 rounded-full ${STATUS_META[status]?.color || 'bg-neutral'}`} />
                  <span className="text-sm flex-1">{STATUS_META[status]?.label || status}</span>
                  <span className="text-sm font-medium">{count}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card>
        <h2 className="font-semibold mb-4">7-Day Trend</h2>
        {summary.weekTrend.length === 0 ? (
          <p className="text-ink-muted text-sm">Not enough data yet to show a trend.</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={summary.weekTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E4E2DC" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#5B5F6E' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#5B5F6E' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E4E2DC', fontSize: 13 }} />
              <Line type="monotone" dataKey="percentage" stroke="#2E4374" strokeWidth={2.5} dot={{ r: 4, fill: '#2E4374' }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Card>
    </div>
  );
}