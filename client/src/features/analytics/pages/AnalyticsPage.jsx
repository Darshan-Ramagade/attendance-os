import { useState, useEffect, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { analyticsApi } from '../api';
import { academicsApi } from '../../academics/api';
import { formatDivisionLabel } from '../../../utils/formatters';

export default function AnalyticsPage() {
  const [subjects, setSubjects] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [divisionId, setDivisionId] = useState('');
  const [threshold, setThreshold] = useState(75);

  const [overall, setOverall] = useState(null);
  const [subjectWise, setSubjectWise] = useState([]);
  const [classAverage, setClassAverage] = useState(null);
  const [defaulters, setDefaulters] = useState([]);
  const [rankings, setRankings] = useState({ top: [], lowest: [] });
  const [trend, setTrend] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    academicsApi.listSubjects().then(({ data }) => setSubjects(data.data));
    academicsApi.listDivisions().then(({ data }) => setDivisions(data.data));
  }, []);

  const loadAnalytics = useCallback(async () => {
    if (!divisionId) return;
    setLoading(true);
    const filters = { divisionId };
    const [ov, sw, ca, df, rk, tr] = await Promise.all([
      analyticsApi.overall(filters),
      analyticsApi.subjectWise(filters),
      analyticsApi.classAverage(filters),
      analyticsApi.defaulters({ ...filters, threshold }),
      analyticsApi.rankings(filters),
      analyticsApi.trend(filters),
    ]);
    setOverall(ov.data.data);
    setSubjectWise(sw.data.data);
    setClassAverage(ca.data.data.average);
    setDefaulters(df.data.data);
    setRankings(rk.data.data);
    setTrend(tr.data.data);
    setLoading(false);
  }, [divisionId, threshold]);

  useEffect(() => { loadAnalytics(); }, [loadAnalytics]);

  return (
    <div className="p-8 max-w-4xl">
      <h1 className="text-xl font-display mb-6">Analytics</h1>

      <div className="flex gap-3 mb-6 items-center">
        <select value={divisionId} onChange={(e) => setDivisionId(e.target.value)}
          className="px-3 py-2 border border-border rounded-lg bg-surface text-ink">
          <option value="">Select Division</option>
          {divisions.map((d) => <option key={d._id} value={d._id}>{formatDivisionLabel(d)}</option>)}
        </select>
        <label className="text-sm text-ink-muted flex items-center gap-2">
          Defaulter threshold:
          <input type="number" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))}
            className="w-16 px-2 py-1 border border-border rounded-lg bg-surface text-ink" />%
        </label>
      </div>

      {!divisionId && <p className="text-ink-muted">Select a division to see analytics.</p>}
      {loading && <p className="text-ink-muted">Loading analytics...</p>}

      {!loading && divisionId && overall?.total === 0 && (
        <p className="text-ink-muted">
          Take some attendance first to see analytics here.
        </p>
      )}

      {!loading && divisionId && overall?.total > 0 && (
        <>
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-surface border border-border rounded-lg p-4">
              <div className="text-2xl font-display">{overall.percentage}%</div>
              <div className="text-ink-muted text-sm">Overall Attendance</div>
            </div>
            <div className="bg-surface border border-border rounded-lg p-4">
              <div className="text-2xl font-display">{classAverage}%</div>
              <div className="text-ink-muted text-sm">Class Average</div>
            </div>
          </div>

          {subjectWise.length > 0 && (
            <div className="mb-8">
              <h2 className="font-semibold mb-3">Subject-wise Attendance</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={subjectWise}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="percentage" fill="#2E4374" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {trend.length > 0 && (
            <div className="mb-8">
              <h2 className="font-semibold mb-3">Monthly Trend</h2>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={trend}>
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="percentage" stroke="#2E4374" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="grid grid-cols-2 gap-6 mb-8">
            <div>
              <h2 className="font-semibold mb-3">Top Attendance</h2>
              <ul className="space-y-1 text-sm">
                {rankings.top.map((s) => (
                  <li key={s._id} className="flex justify-between bg-surface border border-border rounded-lg px-3 py-2">
                    <span>{s.name}</span><span className="text-present font-medium">{s.percentage}%</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-semibold mb-3">Lowest Attendance</h2>
              <ul className="space-y-1 text-sm">
                {rankings.lowest.map((s) => (
                  <li key={s._id} className="flex justify-between bg-surface border border-border rounded-lg px-3 py-2">
                    <span>{s.name}</span><span className="text-absent font-medium">{s.percentage}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <h2 className="font-semibold mb-3">Defaulter List (below {threshold}%)</h2>
            {defaulters.length === 0 ? (
              <p className="text-ink-muted text-sm">No defaulters at this threshold.</p>
            ) : (
              <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
                <thead className="bg-accent-soft">
                  <tr>
                    <th className="text-left px-3 py-2">Roll No</th>
                    <th className="text-left px-3 py-2">Name</th>
                    <th className="text-left px-3 py-2">Present</th>
                    <th className="text-left px-3 py-2">Total</th>
                    <th className="text-left px-3 py-2">%</th>
                  </tr>
                </thead>
                <tbody>
                  {defaulters.map((s) => (
                    <tr key={s._id} className="border-t border-border">
                      <td className="px-3 py-2">{s.rollNumber}</td>
                      <td className="px-3 py-2">{s.name}</td>
                      <td className="px-3 py-2">{s.present}</td>
                      <td className="px-3 py-2">{s.total}</td>
                      <td className="px-3 py-2 text-absent font-medium">{s.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}