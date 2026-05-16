export function topN(items, n, sortKey = 'count', desc = true) {
  const sorted = [...items].sort((a, b) => (desc ? b[sortKey] - a[sortKey] : a[sortKey] - b[sortKey]));
  return sorted.slice(0, n);
}

export function percentLabel(value, total) {
  if (!total) return '0%';
  return `${((value / total) * 100).toFixed(1)}%`;
}

export function truncate(str, max = 48) {
  if (!str) return '';
  return str.length > max ? `${str.slice(0, max - 1)}…` : str;
}
