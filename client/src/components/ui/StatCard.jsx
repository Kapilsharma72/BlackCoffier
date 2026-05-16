const VARIANTS = {
  default: { accent: 'var(--color-primary)', bg: '#eef2ff' },
  intensity: { accent: '#4f46e5', bg: '#eef2ff' },
  likelihood: { accent: '#f59e0b', bg: '#fffbeb' },
  relevance: { accent: '#10b981', bg: '#ecfdf5' },
  count: { accent: '#06b6d4', bg: '#ecfeff' },
};

export default function StatCard({ label, value, variant = 'default' }) {
  const theme = VARIANTS[variant] || VARIANTS.default;

  return (
    <article
      className="stat-card"
      style={{ borderLeftColor: theme.accent, background: `linear-gradient(135deg, ${theme.bg} 0%, #fff 100%)` }}
      aria-label={`${label}: ${value}`}
    >
      <span className="stat-card__value" style={{ color: theme.accent }}>
        {value}
      </span>
      <span className="stat-card__label">{label}</span>
    </article>
  );
}
