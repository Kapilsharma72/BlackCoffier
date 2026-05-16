export const COLORS = {
  primary: '#4f46e5',
  secondary: '#06b6d4',
  accent: '#f59e0b',
  success: '#10b981',
  danger: '#ef4444',
  purple: '#8b5cf6',
  pink: '#ec4899',
};

export const SERIES_PALETTE = [
  COLORS.primary,
  COLORS.secondary,
  COLORS.accent,
  COLORS.success,
  COLORS.danger,
  COLORS.purple,
  COLORS.pink,
];

export const SWOT_COLORS = {
  Strength: '#10b981',
  Weakness: '#ef4444',
  Opportunity: '#f59e0b',
  Threat: '#8b5cf6',
};

export const chartTooltip = {
  backgroundColor: 'rgba(15, 23, 42, 0.92)',
  titleFont: { size: 13, weight: '600' },
  bodyFont: { size: 12 },
  padding: 10,
  cornerRadius: 6,
};

export const defaultBarOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: true, position: 'top', labels: { boxWidth: 12, font: { size: 11 } } },
    tooltip: { enabled: true, ...chartTooltip },
  },
  scales: {
    x: { ticks: { maxRotation: 0, font: { size: 11 } }, grid: { display: false } },
    y: { beginAtZero: true, grid: { color: 'rgba(0, 0, 0, 0.06)' } },
  },
};

export const defaultLineOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: { enabled: true, ...chartTooltip },
  },
  scales: {
    x: { ticks: { maxRotation: 45, font: { size: 11 } }, grid: { display: false } },
    y: { beginAtZero: true, grid: { color: 'rgba(0, 0, 0, 0.06)' } },
  },
  elements: { line: { tension: 0.35 }, point: { radius: 4, hoverRadius: 6 } },
};

export const defaultRadarOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: { ...chartTooltip },
  },
  scales: {
    r: {
      beginAtZero: true,
      ticks: { stepSize: 1, backdropColor: 'transparent' },
      grid: { color: 'rgba(0,0,0,0.08)' },
    },
  },
};

export const defaultDoughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'right', labels: { boxWidth: 12, font: { size: 11 }, padding: 10 } },
    tooltip: { ...chartTooltip },
  },
};

export const defaultScatterOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } },
    tooltip: { ...chartTooltip },
  },
  scales: {
    x: { beginAtZero: true, title: { display: true, font: { size: 11 } }, grid: { color: 'rgba(0,0,0,0.05)' } },
    y: { beginAtZero: true, title: { display: true, font: { size: 11 } }, grid: { color: 'rgba(0,0,0,0.05)' } },
  },
};
