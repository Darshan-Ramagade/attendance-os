import { useState, useEffect, useCallback, useRef } from 'react';
import { attendanceApi } from '../api';
import { academicsApi } from '../../academics/api';
import DatePicker from '../../../components/ui/DatePicker';
import { formatDivisionLabel } from '../../../utils/formatters';

const STATUS_CONFIG = {
  present: { label: 'P', color: 'bg-present' },
  absent: { label: 'A', color: 'bg-absent' },
  late: { label: 'L', color: 'bg-late' },
  leave: { label: 'Lv', color: 'bg-neutral' },
  medical: { label: 'M', color: 'bg-neutral' },
  sports: { label: 'S', color: 'bg-neutral' },
  other: { label: 'O', color: 'bg-neutral' },
};

export default function TakeAttendancePage() {
  const [subjects, setSubjects] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [subjectId, setSubjectId] = useState('');
  const [divisionId, setDivisionId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const [session, setSession] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounceTimers = useRef({});

  useEffect(() => {
    academicsApi.listSubjects().then(({ data }) => setSubjects(data.data));
    academicsApi.listDivisions().then(({ data }) => setDivisions(data.data));
  }, []);

  const loadSession = useCallback(async () => {
    if (!subjectId || !divisionId || !date) return;
    setLoading(true);
    try {
      const { data } = await attendanceApi.getOrCreateSession({ subjectId, divisionId, date });
      setSession(data.data.session);
      setRecords(data.data.records);
    } catch (err) {
      console.error('SESSION LOAD ERROR:', err.response?.status, err.response?.data?.message || err.message);
      setSession(null);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [subjectId, divisionId, date]);

  useEffect(() => { loadSession(); }, [loadSession]);

  const updateStatus = (recordId, status) => {
    setRecords((prev) => prev.map((r) => (r._id === recordId ? { ...r, status } : r)));
    clearTimeout(debounceTimers.current[recordId]);
    debounceTimers.current[recordId] = setTimeout(() => {
      attendanceApi.updateRecord(recordId, { status }).catch(() => loadSession());
    }, 300);
  };

  const updateNote = (recordId, note) => {
    setRecords((prev) => prev.map((r) => (r._id === recordId ? { ...r, note } : r)));
    clearTimeout(debounceTimers.current[`note-${recordId}`]);
    debounceTimers.current[`note-${recordId}`] = setTimeout(() => {
      attendanceApi.updateRecord(recordId, { note }).catch(() => loadSession());
    }, 500);
  };

  const handleMarkAllPresent = async () => {
    if (!session) return;
    setRecords((prev) => prev.map((r) => ({ ...r, status: 'present' })));
    await attendanceApi.bulkMark(session._id, 'present');
  };

  const handleResync = async () => {
    const { data } = await attendanceApi.resyncRoster(session._id);
    if (data.data.added > 0) {
      loadSession();
    }
    alert(`Added ${data.data.added} student(s) to this session.`);
  };

  const handleFinalize = async () => {
    await attendanceApi.finalize(session._id);
    loadSession();
  };

  const handleReopen = async () => {
    await attendanceApi.reopen(session._id);
    loadSession();
  };

  return (
    <div className="p-8 max-w-4xl">
      <h1 className="text-xl font-display mb-6">Take Attendance</h1>

      <div className="flex gap-3 mb-6">
        <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}
          className="px-3 py-2 border border-border rounded-lg bg-surface text-ink">
          <option value="">Select Subject</option>
          {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
        </select>

        <select value={divisionId} onChange={(e) => setDivisionId(e.target.value)}
          className="px-3 py-2 border border-border rounded-lg bg-surface text-ink">
          <option value="">Select Division</option>
          {divisions.map((d) => <option key={d._id} value={d._id}>{formatDivisionLabel(d)}</option>)}
        </select>

        <DatePicker value={date} onChange={setDate} />
      </div>

      {loading && <p className="text-ink-muted">Loading session...</p>}

      {!loading && subjectId && divisionId && session && (
        <>
          <div className="flex items-center justify-between mb-4">
            <div className="flex gap-2">
              <button onClick={handleMarkAllPresent} disabled={session.finalized}
                className="bg-accent text-white px-4 py-2 rounded-lg text-sm disabled:opacity-40">
                Mark All Present
              </button>
              {session.finalized ? (
                <button onClick={handleReopen} className="border border-border px-4 py-2 rounded-lg text-sm">
                  Reopen Session
                </button>
              ) : (
                <button onClick={handleFinalize} className="border border-border px-4 py-2 rounded-lg text-sm">
                  Finalize Session
                </button>
              )}
            </div>
            {session.finalized && <span className="text-sm text-ink-muted">🔒 Finalized</span>}
          </div>
          <div className="flex flex-wrap gap-4 mb-4 text-xs text-ink-muted">
  {Object.entries(STATUS_CONFIG).map(([status, cfg]) => (
    <span key={status} className="flex items-center gap-1.5">
      <span className={`h-4 w-4 rounded-full ${cfg.color} text-white flex items-center justify-center text-[9px] font-mono`}>
        {cfg.label}
      </span>
      <span className="capitalize">{status}</span>
    </span>
  ))}
</div>
          {records.length === 0 ? (
  <div className="text-ink-muted">
    <p className="mb-3">No students found in this session yet.</p>
    <button onClick={handleResync} className="bg-accent text-white px-4 py-2 rounded-lg text-sm">
      Sync Roster Into This Session
    </button>
  </div>
) : (
            <div className="space-y-2">
              {records.map((r) => (
                <div key={r._id} className="flex items-center gap-3 bg-surface border border-border rounded-lg px-4 py-3">
                  <div className="w-40 text-sm">
                    <div className="font-medium">{r.studentId?.name}</div>
                    <div className="text-ink-muted text-xs">{r.studentId?.rollNumber} · {r.studentId?.prn}</div>
                  </div>
                  <div className="flex gap-1">
                    {Object.entries(STATUS_CONFIG).map(([status, cfg]) => (
                      <button
                        key={status}
                        disabled={session.finalized}
                        onClick={() => updateStatus(r._id, status)}
                        className={`h-8 w-8 rounded-full border-2 text-xs font-mono disabled:opacity-40
                          ${r.status === status ? `${cfg.color} text-white border-transparent` : 'border-border text-ink-muted'}`}
                      >
                        {cfg.label}
                      </button>
                    ))}
                  </div>
                  <input
                    placeholder="Note"
                    value={r.note || ''}
                    disabled={session.finalized}
                    onChange={(e) => updateNote(r._id, e.target.value)}
                    className="flex-1 px-2 py-1 text-sm border border-border rounded-lg bg-paper text-ink disabled:opacity-40"
                  />
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}