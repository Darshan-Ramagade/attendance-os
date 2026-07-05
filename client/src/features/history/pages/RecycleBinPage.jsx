import { useState, useEffect } from 'react';
import { historyApi } from '../api';
import { useToast } from '../../../components/Toast';
import { useConfirm } from '../../../components/ConfirmDialog';
import Card from '../../../components/ui/Card';
import PageHeader from '../../../components/ui/PageHeader';
import EmptyState from '../../../components/ui/EmptyState';
import { Trash2 } from 'lucide-react';

export default function RecycleBinPage() {
  const { showToast } = useToast();
  const { confirm } = useConfirm();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    try {
      const { data } = await historyApi.listTrash();
      setRecords(data.data);
    } catch (err) {
      console.error('TRASH LOAD ERROR:', err.response?.status, err.response?.data?.message || err.message);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, []);

  const handleRestore = async (id) => {
    await historyApi.restore(id);
    showToast('Record restored');
    refresh();
  };

  const handlePurge = async (id) => {
    const ok = await confirm({
      title: 'Permanently delete this record?',
      message: 'This action cannot be undone.',
      confirmLabel: 'Delete Permanently',
      danger: true,
    });
    if (!ok) return;
    await historyApi.purge(id);
    showToast('Record permanently deleted');
    refresh();
  };

  return (
    <div className="p-4 md:p-8 max-w-3xl">
      <PageHeader title="Recycle Bin" description="Deleted attendance records — restore or permanently remove." />

      {loading ? (
        <p className="text-ink-muted text-sm">Loading...</p>
      ) : records.length === 0 ? (
        <Card>
          <EmptyState icon={Trash2} title="Nothing in the recycle bin" description="Deleted attendance records will show up here." />
        </Card>
      ) : (
        <div className="space-y-2">
          {records.map((r) => (
            <div key={r._id} className="flex justify-between items-center bg-surface border border-border rounded-lg px-4 py-3 text-sm">
              <span>{r.studentId?.name} &middot; {new Date(r.date).toLocaleDateString()} &middot; <span className="capitalize">{r.status}</span></span>
              <div className="flex gap-4">
                <button onClick={() => handleRestore(r._id)} className="text-accent">Restore</button>
                <button onClick={() => handlePurge(r._id)} className="text-absent">Delete Permanently</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}