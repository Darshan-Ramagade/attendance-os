import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Upload, ArrowLeft } from 'lucide-react';
import { rosterApi } from '../api';
import { academicsApi } from '../../academics/api';
import { useToast } from '../../../components/Toast';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import { useConfirm } from '../../../components/ConfirmDialog';

export default function RosterImportPage() {
  const { divisionId } = useParams();
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const [division, setDivision] = useState(null);
  const [existingStudents, setExistingStudents] = useState([]);
  const [previewRows, setPreviewRows] = useState([]);
  const [errors, setErrors] = useState([]);
  const [pasteText, setPasteText] = useState('');
  const [status, setStatus] = useState('');
  const [fileName, setFileName] = useState('');
  const { confirm } = useConfirm();

  useEffect(() => {
    academicsApi.listDivisions().then(({ data }) => {
      setDivision(data.data.find((d) => d._id === divisionId));
    });
    rosterApi.listForDivision(divisionId).then(({ data }) => setExistingStudents(data.data));
  }, [divisionId]);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);
    setStatus('Parsing file...');
    try {
      const { data } = await rosterApi.previewFile(file);
      setPreviewRows(data.data.students);
      setErrors(data.data.errors);
      setStatus('');
    } catch (err) {
      setStatus(err.response?.data?.message || 'Failed to parse file');
      showToast('Failed to parse file', 'error');
    }
  };

  const handlePasteParse = async () => {
    if (!pasteText.trim()) return;
    const { data } = await rosterApi.previewPaste(pasteText);
    setPreviewRows(data.data.students);
    setErrors(data.data.errors);
  };

  const handleFieldEdit = (index, field, value) => {
    setPreviewRows((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  };

  const handleRemoveRow = (index) => {
    setPreviewRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClearAll = async () => {
    if (previewRows.length > 0) {
      const ok = await confirm({
        title: 'Discard parsed rows?',
        message: `This will discard all ${previewRows.length} parsed rows. This can't be undone.`,
        confirmLabel: 'Discard',
        danger: true,
      });
      if (!ok) return;
    }
    setPreviewRows([]);
    setErrors([]);
    setPasteText('');
    setFileName('');
    setStatus('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCommit = async () => {
    setStatus('Importing...');
    try {
      await rosterApi.commit(divisionId, previewRows);
      showToast(`${previewRows.length} students imported`);
      setStatus('');
      setPreviewRows([]);
      setFileName('');
      const { data } = await rosterApi.listForDivision(divisionId);
      setExistingStudents(data.data);
    } catch {
      setStatus('');
      showToast('Import failed', 'error');
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-3xl">
      <Link to="/divisions" className="text-accent text-sm inline-flex items-center gap-1 mb-3">
        <ArrowLeft size={14} /> Back to Divisions
      </Link>
      <h1 className="text-xl font-display mb-6">Roster — {division?.name || '...'}</h1>

      <Card className="mb-6">
        <h2 className="font-semibold mb-3">Upload Excel / CSV / PDF</h2>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full border-2 border-dashed border-border rounded-lg py-8 flex flex-col items-center gap-2 text-ink-muted hover:border-accent hover:text-accent hover:bg-accent-soft/50 transition-colors"
        >
          <Upload size={22} />
          <span className="text-sm font-medium">{fileName || 'Click to choose a file'}</span>
          <span className="text-xs">.xlsx, .csv, or .pdf — max 5MB</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv,.pdf"
          onChange={handleFileChange}
          className="hidden"
        />
      </Card>

      <Card className="mb-6">
        <h2 className="font-semibold mb-3">Or paste roll data</h2>
        <textarea
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder="Roll No	PRN	Name (tab or comma separated, one student per line)"
          className="w-full h-24 px-3 py-2 border border-border rounded-lg bg-paper text-ink text-sm"
        />
        <Button onClick={handlePasteParse} className="mt-3">Parse Pasted Text</Button>
      </Card>

      {status && <p className="text-ink-muted mb-4 text-sm">{status}</p>}

      {errors.length > 0 && (
        <div className="mb-4 bg-absent/10 border border-absent/30 rounded-lg p-3 text-sm">
          <p className="font-semibold text-absent mb-1">{errors.length} row(s) need attention:</p>
          <ul className="text-ink-muted list-disc pl-5">
            {errors.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>
      )}

      {previewRows.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Preview ({previewRows.length} students)</h2>
            <button onClick={handleClearAll} className="text-absent text-sm">Clear All</button>
          </div>
          <div className="overflow-x-auto border border-border rounded-lg">
            <table className="w-full text-sm">
              <thead className="bg-accent-soft">
                <tr>
                  <th className="text-left px-3 py-2">Roll No</th>
                  <th className="text-left px-3 py-2">PRN</th>
                  <th className="text-left px-3 py-2">Name</th>
                  <th className="px-3 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row, i) => (
                  <tr key={i} className="border-t border-border">
                    <td className="px-3 py-1">
                      <input value={row.rollNumber} onChange={(e) => handleFieldEdit(i, 'rollNumber', e.target.value)}
                        className="w-full bg-transparent" />
                    </td>
                    <td className="px-3 py-1">
                      <input value={row.prn} onChange={(e) => handleFieldEdit(i, 'prn', e.target.value)}
                        className="w-full bg-transparent" />
                    </td>
                    <td className="px-3 py-1">
                      <input value={row.name} onChange={(e) => handleFieldEdit(i, 'name', e.target.value)}
                        className="w-full bg-transparent" />
                    </td>
                    <td className="px-3 py-1">
                      <button onClick={() => handleRemoveRow(i)} className="text-absent text-xs">Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex gap-3 mt-4">
            <Button onClick={handleCommit}>Confirm & Import {previewRows.length} Students</Button>
            <Button variant="secondary" onClick={handleClearAll}>Cancel</Button>
          </div>
        </div>
      )}

      <h2 className="font-semibold mb-3">Current Roster ({existingStudents.length})</h2>
      {existingStudents.length === 0 ? (
        <p className="text-ink-muted text-sm">No students yet — import a roster above.</p>
      ) : (
        <div className="overflow-x-auto border border-border rounded-lg">
          <table className="w-full text-sm">
            <tbody>
              {existingStudents.map((s) => (
                <tr key={s._id} className="border-t border-border first:border-t-0">
                  <td className="px-3 py-2 text-ink-muted w-16">{s.rollNumber}</td>
                  <td className="px-3 py-2 text-ink-muted w-28">{s.prn}</td>
                  <td className="px-3 py-2">{s.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}