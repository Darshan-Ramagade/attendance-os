import { createContext, useContext, useState, useCallback } from 'react';
import { AlertTriangle } from 'lucide-react';

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null); // { title, message, confirmLabel, danger, resolve }

  const confirm = useCallback(({ title, message, confirmLabel = 'Confirm', danger = false }) => {
    return new Promise((resolve) => {
      setDialog({ title, message, confirmLabel, danger, resolve });
    });
  }, []);

  const handleClose = (result) => {
    dialog?.resolve(result);
    setDialog(null);
  };

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {dialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => handleClose(false)} />
          <div className="relative bg-surface border border-border rounded-xl shadow-lg max-w-sm w-full p-6">
            <div className="flex items-start gap-3 mb-4">
              <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${dialog.danger ? 'bg-absent/15 text-absent' : 'bg-accent-soft text-accent'}`}>
                <AlertTriangle size={18} />
              </div>
              <div>
                <h3 className="font-semibold text-ink">{dialog.title}</h3>
                {dialog.message && <p className="text-ink-muted text-sm mt-1">{dialog.message}</p>}
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button onClick={() => handleClose(false)} className="px-4 py-2 rounded-lg text-sm text-ink-muted hover:bg-accent-soft">
                Cancel
              </button>
              <button
                onClick={() => handleClose(true)}
                className={`px-4 py-2 rounded-lg text-sm font-medium text-white ${dialog.danger ? 'bg-absent' : 'bg-accent'}`}
              >
                {dialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export const useConfirm = () => useContext(ConfirmContext);