import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { COLORS } from '../../utils/chartConfigs.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function YearTrendChart() {
  const { stats } = useDashboard();

  if (!stats || !stats.countByYear || stats.countByYear.length === 0) return null;

  const sorted = [...stats.countByYear]
    .filter((d) => d.year >= 2000 && d.year <= 2035)
    .sort((a, b) => a.year - b.year);

  if (sorted.length === 0) return null;

  const data = {
    labels: sorted.map((d) => d.year),
    datasets: [{
      label: 'Insight Count',
      data: sorted.map((d) => d.count),
      borderColor: COLORS.secondary,
      backgroundColor: COLORS.secondary + '33',
      borderWidth: 2,
      pointBackgroundColor: COLORS.secondary,
      pointRadius: 4,
      fill: true,
      tension: 0.3,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: true, text: 'Insights by Year (2000–2035)' },
      tooltip: { mode: 'index', intersect: false },
    },
    scales: {
      x: {
        title: { display: true, text: 'Year' },
        ticks: { maxRotation: 45, font: { size: 11 } },
        grid: { display: false },
      },
      y: {
        beginAtZero: true,
        title: { display: true, text: 'Insight Count' },
        grid: { color: 'rgba(0,0,0,0.05)' },
      },
    },
  };

  return <Line data={data} options={options} />;
}
