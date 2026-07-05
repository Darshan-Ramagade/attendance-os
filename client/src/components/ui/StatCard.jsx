export default function StatCard({ icon: Icon, label, value, accent = false }) {
    return (
      <div className="bg-surface border border-border rounded-xl shadow-sm p-5 flex items-center gap-4">
        <div className={`h-11 w-11 rounded-lg flex items-center justify-center ${accent ? 'bg-accent text-white' : 'bg-accent-soft text-accent'}`}>
          <Icon size={20} />
        </div>
        <div>
          <div className="text-2xl font-display leading-none">{value}</div>
          <div className="text-ink-muted text-sm mt-1">{label}</div>
        </div>
      </div>
    );
  }