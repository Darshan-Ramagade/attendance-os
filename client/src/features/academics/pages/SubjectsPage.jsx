import { useState, useEffect } from 'react';
import { useConfirm } from '../../../components/ConfirmDialog';
import { useToast } from '../../../components/Toast';
import { academicsApi } from '../api';

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState({ name: '', code: '', semester: '' });
  const [loading, setLoading] = useState(true);
  const { confirm } = useConfirm();
const { showToast } = useToast();

  const refresh = async () => {
    setLoading(true);
    const { data } = await academicsApi.listSubjects();
    setSubjects(data.data);
    setLoading(false);
  };

  useEffect(() => { refresh(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await academicsApi.createSubject(form);
    setForm({ name: '', code: '', semester: '' });
    refresh();
    showToast('Subject added');
  };

  const handleDelete = async (id) => {
    const ok = await confirm({ title: 'Delete this subject?', confirmLabel: 'Delete', danger: true });
    if (!ok) return;
    await academicsApi.deleteSubject(id);
    showToast('Subject deleted');
    refresh();
  };

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-xl font-display mb-6">Subjects</h1>

      <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
        <input
          placeholder="Subject name" value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="flex-1 px-3 py-2 border border-border rounded-lg bg-surface text-ink" required
        />
        <input
          placeholder="Code" value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value })}
          className="w-24 px-3 py-2 border border-border rounded-lg bg-surface text-ink"
        />
        <button type="submit" className="bg-accent text-white px-4 py-2 rounded-lg">Add</button>
      </form>

      {loading ? (
        <p className="text-ink-muted">Loading…</p>
      ) : subjects.length === 0 ? (
        <p className="text-ink-muted">No subjects yet. Add your first one above.</p>
      ) : (
        <ul className="space-y-2">
          {subjects.map((s) => (
            <li key={s._id} className="flex justify-between items-center bg-surface border border-border rounded-lg px-4 py-3">
              <span>{s.name} {s.code && <span className="text-ink-muted">({s.code})</span>}</span>
              <button onClick={() => handleDelete(s._id)} className="text-absent text-sm">Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}