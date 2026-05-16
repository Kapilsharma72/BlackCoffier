import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { COLORS, defaultBarOptions } from '../../utils/chartConfigs.js';
import { truncate } from '../../utils/chartHelpers.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function SourceBarChart() {
  const { stats } = useDashboard();
  if (!stats?.countBySource?.length) return null;

  const items = stats.countBySource;

  const data = {
    labels: items.map((d) => truncate(d.source, 22)),
    datasets: [{
      label: 'Articles',
      data: items.map((d) => d.count),
      backgroundColor: COLORS.secondary + 'bb',
      borderColor: COLORS.secondary,
      borderWidth: 1,
      borderRadius: 4,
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
          title: (items) => stats.countBySource[items[0].dataIndex]?.source || '',
        },
      },
    },
    scales: {
      x: { beginAtZero: true, title: { display: true, text: 'Count' } },
      y: { grid: { display: false } },
    },
  };

  return <Bar data={data} options={options} />;
}
