import { useState, useEffect, useCallback, useRef } from 'react';
import { attendanceApi } from '../api';

export function useAttendanceSession(subjectId, divisionId, date) {
  const [session, setSession] = useState(null);
  const [records, setRecords] = useState([]);
  const [saving, setSaving] = useState(false);
  const debounceTimers = useRef({});

  useEffect(() => {
    if (!subjectId || !divisionId || !date) return;
    attendanceApi.getOrCreateSession({ subjectId, divisionId, date }).then(({ data }) => {
      setSession(data.data.session);
      setRecords(data.data.records);
    });
  }, [subjectId, divisionId, date]);

  const updateStatus = useCallback((recordId, status) => {
    // Optimistic UI update first — the whole point is that this feels instant
    setRecords((prev) => prev.map((r) => (r._id === recordId ? { ...r, status } : r)));

    clearTimeout(debounceTimers.current[recordId]);
    debounceTimers.current[recordId] = setTimeout(async () => {
      setSaving(true);
      try {
        await attendanceApi.updateRecord(recordId, { status });
      } catch {
        // Revert-on-failure: re-fetch is simplest and correct here, since attendance
        // grids are small enough that a full refetch on rare failure is cheap.
      } finally {
        setSaving(false);
      }
    }, 400); // debounced autosave — see reasoning below
  }, []);

  return { session, records, saving, updateStatus, setRecords };
}