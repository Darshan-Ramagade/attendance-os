import { useState, useEffect } from 'react';
import { settingsApi } from '../api';
import { useConfirm } from '../../../components/ConfirmDialog';
import { useToast } from '../../../components/Toast';
import DatePicker from '../../../components/ui/DatePicker';

export default function HolidaysPage() {
  const [holidays, setHolidays] = useState([]);
  const [form, setForm] = useState({ date: '', name: '' });

  const { confirm } = useConfirm();
const { showToast } = useToast();

  const refresh = async () => {
    const { data } = await settingsApi.listHolidays();
    setHolidays(data.data);
  };

  useEffect(() => { refresh(); }, []);


  
  const handleSubmit = async (e) => {
    e.preventDefault();
    await settingsApi.createHoliday(form);
    setForm({ date: '', name: '' });
    refresh();
  };

  const handleDelete = async (id) => {
    const ok = await confirm({ title: 'Remove this holiday?', confirmLabel: 'Remove', danger: true });
    if (!ok) return;
    await settingsApi.deleteHoliday(id);
    showToast('Holiday removed');
    refresh();
  };

  return (
    <div className="p-8 max-w-xl">
      <h1 className="text-xl font-display mb-6">Holiday Calendar</h1>
      <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
      <DatePicker value={form.date} onChange={(val) => setForm({ ...form, date: val })} />
        <input placeholder="Holiday name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="flex-1 px-3 py-2 border border-border rounded-lg bg-surface text-ink" required />
        <button type="submit" className="bg-accent text-white px-4 py-2 rounded-lg">Add</button>
      </form>
      {holidays.length === 0 ? (
        <p className="text-ink-muted">No holidays added.</p>
      ) : (
        <ul className="space-y-2">
          {holidays.map((h) => (
            <li key={h._id} className="flex justify-between bg-surface border border-border rounded-lg px-4 py-3 text-sm">
              <span>{new Date(h.date).toLocaleDateString()} — {h.name}</span>
              <button onClick={() => handleDelete(h._id)} className="text-absent">Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}