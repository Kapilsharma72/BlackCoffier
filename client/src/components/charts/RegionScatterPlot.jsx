import { useMemo } from 'react';
import { Chart as ChartJS, LinearScale, PointElement, Tooltip, Legend } from 'chart.js';
import { Scatter } from 'react-chartjs-2';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { SERIES_PALETTE } from '../../utils/chartConfigs.js';

ChartJS.register(LinearScale, PointElement, Tooltip, Legend);

function seededRandom(seed) {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

export default function RegionScatterPlot() {
  const { insights } = useDashboard();

  const datasets = useMemo(() => {
    if (!insights || insights.length === 0) return [];

    const sample = insights.slice(0, 500);
    const regionMap = new Map();
    sample.forEach((insight, idx) => {
      const region = insight.region || 'Unknown';
      if (!regionMap.has(region)) regionMap.set(region, []);
      regionMap.get(region).push({ insight, idx });
    });

    const sorted = Array.from(regionMap.entries()).sort((a, b) => b[1].length - a[1].length);
    const top8 = sorted.slice(0, 8).map(([r]) => r);
    const otherEntries = sorted.slice(8).flatMap(([, items]) => items);

    const buildPoints = (entries) =>
      entries.map(({ insight, idx }) => ({
        x: (insight.likelihood || 0) + (seededRandom(idx * 3) - 0.5) * 0.35,
        y: (insight.relevance  || 0) + (seededRandom(idx * 7) - 0.5) * 0.35,
        title: insight.title,
        region: insight.region || 'Unknown',
      }));

    const result = top8.map((region, index) => ({
      label: region,
      data: buildPoints(regionMap.get(region)),
      backgroundColor: SERIES_PALETTE[index % SERIES_PALETTE.length] + 'aa',
      borderColor: SERIES_PALETTE[index % SERIES_PALETTE.length],
      borderWidth: 1,
      pointRadius: 4,
      pointHoverRadius: 6,
    }));

    if (otherEntries.length > 0) {
      result.push({
        label: 'Other',
        data: buildPoints(otherEntries),
        backgroundColor: '#94a3b8aa',
        borderColor: '#94a3b8',
        borderWidth: 1,
        pointRadius: 3,
        pointHoverRadius: 5,
      });
    }

    return result;
  }, [insights]);

  if (!insights || insights.length === 0) return null;

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'bottom', labels: { boxWidth: 10, font: { size: 10 }, padding: 6 } },
      tooltip: {
        callbacks: {
          label(ctx) {
            const p = ctx.raw;
            return [`Region: ${p.region}`, `Likelihood: ${p.x.toFixed(2)}`, `Relevance: ${p.y.toFixed(2)}`];
          },
        },
      },
    },
    scales: {
      x: { min: 0, max: 5, title: { display: true, text: 'Likelihood' }, grid: { color: 'rgba(0,0,0,0.06)' }, ticks: { stepSize: 1 } },
      y: { min: 0, max: 7, title: { display: true, text: 'Relevance' }, grid: { color: 'rgba(0,0,0,0.06)' }, ticks: { stepSize: 1 } },
    },
  };

  return <Scatter data={{ datasets }} options={options} />;
}
