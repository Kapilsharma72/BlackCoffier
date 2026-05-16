import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useMemo } from 'react';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { COLORS, chartTooltip } from '../../utils/chartConfigs.js';
import { groupBy, mean } from '../../utils/dataHelpers.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function MetricsGroupedChart() {
  const { insights } = useDashboard();

  const sectors = useMemo(() => {
    if (!insights?.length) return [];
    const grouped = groupBy(
      insights.filter((d) => d.sector && d.sector.trim()),
      'sector'
    );
    return Object.entries(grouped)
      .map(([sector, rows]) => ({
        sector,
        count: rows.length,
        intensity: mean(rows.map((r) => r.intensity)),
        likelihood: mean(rows.map((r) => r.likelihood)),
        relevance: mean(rows.map((r) => r.relevance)),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [insights]);

  if (!sectors.length) return null;

  const data = {
    labels: sectors.map((s) => s.sector.length > 18 ? `${s.sector.slice(0, 17)}…` : s.sector),
    datasets: [
      {
        label: 'Intensity',
        data: sectors.map((s) => s.intensity),
        backgroundColor: COLORS.primary + 'cc',
        borderRadius: 4,
      },
      {
        label: 'Likelihood',
        data: sectors.map((s) => s.likelihood),
        backgroundColor: COLORS.accent + 'cc',
        borderRadius: 4,
      },
      {
        label: 'Relevance',
        data: sectors.map((s) => s.relevance),
        backgroundColor: COLORS.success + 'cc',
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { boxWidth: 12 } },
      tooltip: chartTooltip,
    },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, suggestedMax: 6, title: { display: true, text: 'Average score' } },
    },
  };

  return <Bar data={data} options={options} />;
}
