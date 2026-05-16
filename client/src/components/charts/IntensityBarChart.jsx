import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { SERIES_PALETTE, defaultBarOptions } from '../../utils/chartConfigs.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function IntensityBarChart() {
  const { stats } = useDashboard();
  if (!stats?.avgIntensityBySector?.length) return null;

  const items = stats.avgIntensityBySector
    .filter((d) => d.sector && d.sector.trim())
    .sort((a, b) => b.avgIntensity - a.avgIntensity)
    .slice(0, 10);

  const data = {
    labels: items.map((d) => (d.sector.length > 16 ? `${d.sector.slice(0, 15)}…` : d.sector)),
    datasets: [{
      label: 'Avg intensity',
      data: items.map((d) => d.avgIntensity),
      backgroundColor: items.map((_, i) => SERIES_PALETTE[i % SERIES_PALETTE.length] + 'cc'),
      borderColor: items.map((_, i) => SERIES_PALETTE[i % SERIES_PALETTE.length]),
      borderWidth: 1,
      borderRadius: 6,
    }],
  };

  const options = {
    ...defaultBarOptions,
    indexAxis: 'y',
    plugins: {
      ...defaultBarOptions.plugins,
      legend: { display: false },
      tooltip: {
        callbacks: {
          title: (ctx) => items[ctx[0].dataIndex]?.sector || '',
        },
      },
    },
    scales: {
      x: { beginAtZero: true, title: { display: true, text: 'Average intensity' } },
      y: { grid: { display: false }, ticks: { font: { size: 11 } } },
    },
  };

  return <Bar data={data} options={options} />;
}
