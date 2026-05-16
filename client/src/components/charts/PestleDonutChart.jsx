import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { SERIES_PALETTE } from '../../utils/chartConfigs.js';

ChartJS.register(ArcElement, Tooltip, Legend);

// Capitalise first letter of each word for display
function capitalise(str) {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default function PestleDonutChart() {
  const { stats } = useDashboard();

  if (!stats || !stats.countByPestle || stats.countByPestle.length === 0) return null;

  // Filter out empty/null pestle values and sort by count desc
  const items = stats.countByPestle
    .filter((d) => d.pestle && d.pestle.trim() !== '')
    .sort((a, b) => b.count - a.count);

  if (items.length === 0) return null;

  const data = {
    labels: items.map((d) => capitalise(d.pestle)),
    datasets: [{
      label: 'Count',
      data: items.map((d) => d.count),
      backgroundColor: items.map((_, i) => SERIES_PALETTE[i % SERIES_PALETTE.length] + 'dd'),
      borderColor: items.map((_, i) => SERIES_PALETTE[i % SERIES_PALETTE.length]),
      borderWidth: 2,
      hoverOffset: 8,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '60%',
    plugins: {
      legend: {
        display: true,
        position: 'right',
        labels: { boxWidth: 12, font: { size: 11 }, padding: 8 },
      },
      title: { display: true, text: 'PESTLE Distribution' },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.label}: ${ctx.raw} (${((ctx.raw / items.reduce((s, d) => s + d.count, 0)) * 100).toFixed(1)}%)`,
        },
      },
    },
  };

  return <Doughnut data={data} options={options} />;
}
