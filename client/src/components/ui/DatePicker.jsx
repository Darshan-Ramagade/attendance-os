import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

function toDateString(date) {
  return date.toISOString().slice(0, 10);
}

function formatDisplay(dateStr) {
  if (!dateStr) return 'Select date';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function DatePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(value ? new Date(value + 'T00:00:00') : new Date());
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const selectedDateStr = value;
  const todayStr = toDateString(new Date());

  const handleSelect = (day) => {
    const picked = new Date(year, month, day);
    onChange(toDateString(picked));
    setOpen(false);
  };

  const goToToday = () => {
    const today = new Date();
    setViewDate(today);
    onChange(toDateString(today));
    setOpen(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 px-3 py-2 border border-border rounded-lg bg-surface text-ink text-sm min-w-[160px]"
      >
        <Calendar size={16} className="text-ink-muted" />
        {formatDisplay(value)}
      </button>

      {open && (
        <div className="absolute z-30 mt-2 bg-surface border border-border rounded-xl shadow-lg p-4 w-72">
          <div className="flex items-center justify-between mb-3">
            <button onClick={() => setViewDate(new Date(year, month - 1, 1))} className="p-1 rounded-lg hover:bg-accent-soft text-ink-muted">
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm font-medium">
              {viewDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </span>
            <button onClick={() => setViewDate(new Date(year, month + 1, 1))} className="p-1 rounded-lg hover:bg-accent-soft text-ink-muted">
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <div key={d} className="text-center text-xs text-ink-muted font-medium py-1">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, i) => {
              if (day === null) return <div key={`empty-${i}`} />;
              const dateStr = toDateString(new Date(year, month, day));
              const isSelected = dateStr === selectedDateStr;
              const isToday = dateStr === todayStr;
              return (
                <button
                  key={day}
                  onClick={() => handleSelect(day)}
                  className={`h-8 w-8 rounded-lg text-sm flex items-center justify-center transition-colors
                    ${isSelected ? 'bg-accent text-white font-medium' : isToday ? 'bg-accent-soft text-accent font-medium' : 'text-ink hover:bg-accent-soft'}`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="flex justify-between mt-3 pt-3 border-t border-border">
            <button onClick={() => { onChange(''); setOpen(false); }} className="text-xs text-ink-muted hover:text-ink">
              Clear
            </button>
            <button onClick={goToToday} className="text-xs text-accent font-medium">
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}