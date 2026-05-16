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

export default function CountryIntensityMap() {
  const { stats } = useDashboard();

  if (!stats?.intensityByCountry?.length) return null;

  const { intensityByCountry } = stats;

  const data = {
    labels: intensityByCountry.map((item) => item.country),
    datasets: [{
      label: 'Mean Intensity',
      data: intensityByCountry.map((item) => item.avgIntensity),
      backgroundColor: COLORS.danger,
      borderColor: COLORS.danger,
      borderWidth: 1,
    }],
  };

  const options = {
    ...defaultBarOptions,
    indexAxis: 'y',
    plugins: {
      ...defaultBarOptions.plugins,
      title: { display: true, text: 'Top 10 Countries by Average Intensity' },
    },
    scales: {
      x: { ...defaultBarOptions.scales.x, beginAtZero: true, title: { display: true, text: 'Mean Intensity' } },
      y: { ...defaultBarOptions.scales.y, title: { display: true, text: 'Country' } },
    },
  };

  return <Bar data={data} options={options} />;
}
