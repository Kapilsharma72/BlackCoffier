import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { COLORS, defaultBarOptions } from '../../utils/chartConfigs.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function CityBarChart() {
  const { stats } = useDashboard();

  if (!stats?.countByCity?.length) return null;

  const items = stats.countByCity.filter((d) => d.city && d.city.trim() !== '');

  const data = {
    labels: items.map((d) => d.city),
    datasets: [
      {
        label: 'Insight count',
        data: items.map((d) => d.count),
        backgroundColor: COLORS.secondary,
        borderWidth: 0,
      },
    ],
  };

  const options = {
    ...defaultBarOptions,
    indexAxis: 'y',
    plugins: {
      ...defaultBarOptions.plugins,
      title: { display: true, text: 'Mentions by city (from article text)' },
    },
    scales: {
      x: { ...defaultBarOptions.scales.y, title: { display: true, text: 'Count' } },
      y: { ...defaultBarOptions.scales.x, title: { display: true, text: 'City' } },
    },
  };

  return <Bar data={data} options={options} />;
}
