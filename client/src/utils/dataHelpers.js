export function mean(arr) {
  if (!arr || arr.length === 0) return 0;
  const numeric = arr.filter((v) => typeof v === 'number' && !isNaN(v));
  if (numeric.length === 0) return 0;
  return numeric.reduce((acc, v) => acc + v, 0) / numeric.length;
}

export function groupBy(arr, key) {
  if (!arr || arr.length === 0) return {};
  return arr.reduce((groups, item) => {
    const groupKey = String(item[key]);
    if (!Object.prototype.hasOwnProperty.call(groups, groupKey)) {
      groups[groupKey] = [];
    }
    groups[groupKey].push(item);
    return groups;
  }, {});
}

export function formatNumber(n, decimals = 1) {
  if (n === null || n === undefined || (typeof n === 'number' && isNaN(n))) return '0';
  const num = Number(n);
  if (isNaN(num)) return '0';
  return num.toFixed(decimals);
}
