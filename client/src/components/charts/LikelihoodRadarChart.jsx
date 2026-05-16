import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { COLORS } from '../../utils/chartConfigs.js';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function LikelihoodRadarChart() {
  const { stats, insights } = useDashboard();

  if (!stats || !stats.avgLikelihoodByRegion || stats.avgLikelihoodByRegion.length === 0) return null;

  const regionCounts = {};
  if (insights) {
    for (const d of insights) {
      if (d.region) regionCounts[d.region] = (regionCounts[d.region] || 0) + 1;
    }
  }

  const top8 = stats.avgLikelihoodByRegion
    .slice()
    .sort((a, b) => (regionCounts[b.region] || 0) - (regionCounts[a.region] || 0))
    .slice(0, 8);

  const data = {
    labels: top8.map((d) => d.region),
    datasets: [{
      label: 'Avg Likelihood',
      data: top8.map((d) => d.avgLikelihood),
      borderColor: COLORS.accent,
      backgroundColor: COLORS.accent + '40',
      borderWidth: 2,
      pointBackgroundColor: COLORS.accent,
      fill: true,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: true, text: 'Avg Likelihood by Region (Top 8)' },
    },
    scales: {
      r: {
        min: 0,
        max: 5,
        beginAtZero: true,
        ticks: { stepSize: 1, display: false },
        pointLabels: {
          font: { size: 11, weight: '500' },
          color: '#374151',
          padding: 8,
        },
        grid: { color: '#e5e7eb' },
        angleLines: { color: '#d1d5db' },
      },
    },
  };

  return <Radar data={data} options={options} />;
}
