export default function FilterBadge({ label, value, onRemove, dimension }) {
  const displayLabel = label || dimension;
  return (
    <span className="filter-badge" aria-label={`Active filter: ${displayLabel} is ${value}`}>
      <span className="badge-label">{displayLabel}: </span>
      <span className="badge-value">{value}</span>
      {onRemove && (
        <button className="badge-remove" onClick={onRemove} aria-label={`Remove ${displayLabel} filter`}>
          ×
        </button>
      )}
    </span>
  );
}
