export default function PageHeader({ title, description, action }) {
    return (
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-display text-ink">{title}</h1>
          {description && <p className="text-ink-muted text-sm mt-1">{description}</p>}
        </div>
        {action}
      </div>
    );
  }