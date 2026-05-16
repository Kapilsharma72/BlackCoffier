import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { COLORS, defaultBarOptions } from '../../utils/chartConfigs.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function ImpactChart() {
  const { stats } = useDashboard();
  if (!stats?.countByImpact?.length) return null;

  // Build a complete range from 1–6 so the chart always has a full axis,
  // filling in 0 for any level that has no data.
  const countMap = {};
  for (const d of stats.countByImpact) countMap[d.impact] = d.count;

  const maxLevel = Math.max(6, ...stats.countByImpact.map((d) => d.impact));
  const levels = Array.from({ length: maxLevel }, (_, i) => i + 1);
  const counts = levels.map((l) => countMap[l] || 0);

  const data = {
    labels: levels.map((l) => `Level ${l}`),
    datasets: [{
      label: 'Insights',
      data: counts,
      backgroundColor: levels.map((l) =>
        countMap[l] ? COLORS.accent + 'cc' : COLORS.accent + '22'
      ),
      borderColor: levels.map((l) =>
        countMap[l] ? COLORS.accent : COLORS.accent + '44'
      ),
      borderWidth: 1,
      borderRadius: 6,
    }],
  };

  const options = {
    ...defaultBarOptions,
    plugins: { ...defaultBarOptions.plugins, legend: { display: false } },
    scales: {
      x: { ...defaultBarOptions.scales.x, title: { display: true, text: 'Impact score' } },
      y: { ...defaultBarOptions.scales.y, title: { display: true, text: 'Count' } },
    },
  };

  return <Bar data={data} options={options} />;
}
