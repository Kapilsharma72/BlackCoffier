import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { SWOT_COLORS, defaultDoughnutOptions } from '../../utils/chartConfigs.js';
import { percentLabel } from '../../utils/chartHelpers.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const ORDER = ['Strength', 'Opportunity', 'Threat', 'Weakness'];

export default function SwotChart() {
  const { stats } = useDashboard();
  if (!stats?.countBySwot?.length) return null;

  const items = ORDER.map((name) => {
    const row = stats.countBySwot.find((d) => d.swot === name);
    return { swot: name, count: row?.count || 0 };
  }).filter((d) => d.count > 0);

  if (!items.length) return null;
  const total = items.reduce((s, d) => s + d.count, 0);

  const data = {
    labels: items.map((d) => d.swot),
    datasets: [{
      data: items.map((d) => d.count),
      backgroundColor: items.map((d) => SWOT_COLORS[d.swot] + 'dd'),
      borderColor: items.map((d) => SWOT_COLORS[d.swot]),
      borderWidth: 2,
      hoverOffset: 10,
    }],
  };

  const options = {
    ...defaultDoughnutOptions,
    cutout: '55%',
    plugins: {
      ...defaultDoughnutOptions.plugins,
      legend: { position: 'bottom', labels: { padding: 14, font: { size: 12, weight: '500' } } },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.label}: ${ctx.raw} insights (${percentLabel(ctx.raw, total)})`,
        },
      },
    },
  };

  return <Doughnut data={data} options={options} />;
}
