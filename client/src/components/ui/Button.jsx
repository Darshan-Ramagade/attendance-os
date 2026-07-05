export default function Button({ children, variant = 'primary', className = '', ...props }) {
    const base = 'px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed';
    const variants = {
      primary: 'bg-accent text-white hover:opacity-90',
      secondary: 'border border-border text-ink hover:bg-accent-soft',
      danger: 'text-absent hover:bg-absent/10',
      ghost: 'text-ink-muted hover:text-ink',
    };
    return (
      <button className={`${base} ${variants[variant]} ${className}`} {...props}>
        {children}
      </button>
    );
  }