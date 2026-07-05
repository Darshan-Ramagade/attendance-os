import { Link } from 'react-router-dom';

export default function EmptyState({ icon: Icon, title, description, actionLabel, actionTo }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      {Icon && (
        <div className="h-14 w-14 rounded-full bg-accent-soft text-accent flex items-center justify-center mb-4">
          <Icon size={24} />
        </div>
      )}
      <h3 className="font-display text-lg mb-1">{title}</h3>
      {description && <p className="text-ink-muted text-sm max-w-sm mb-5">{description}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="bg-accent text-white text-sm px-4 py-2 rounded-lg">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}