const STATUS_CONFIG = {
    present: { color: 'bg-present', label: 'P', fill: 'solid' },
    absent: { color: 'bg-absent', label: 'A', fill: 'solid' },
    late: { color: 'bg-late', label: 'L', fill: 'half' },
    leave: { color: 'bg-neutral', label: 'Lv', fill: 'ring' },
    medical: { color: 'bg-neutral', label: 'M', fill: 'ring' },
    sports: { color: 'bg-neutral', label: 'S', fill: 'ring' },
    other: { color: 'bg-neutral', label: 'O', fill: 'ring' },
  };
  
  export default function StatusDotButton({ status, active, onClick }) {
    const config = STATUS_CONFIG[status];
    return (
      <button
        onClick={onClick}
        aria-pressed={active}
        aria-label={`Mark ${status}`}
        className={`h-8 w-8 rounded-full border-2 flex items-center justify-center text-xs font-mono transition-all
          ${active ? `${config.color} text-white border-transparent scale-105` : 'border-border text-ink-muted hover:border-accent'}`}
      >
        {config.label}
      </button>
    );
  }