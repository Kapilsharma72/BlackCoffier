import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { COLORS, defaultBarOptions } from '../../utils/chartConfigs.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function RelevanceTopicChart() {
  const { stats } = useDashboard();
  if (!stats?.avgRelevanceByTopic?.length) return null;

  const topicFreq = {};
  stats.topicFrequency?.forEach(({ topic, count }) => {
    topicFreq[topic] = count;
  });

  const top = stats.avgRelevanceByTopic
    .filter((d) => d.topic && d.topic.trim())
    .sort((a, b) => (topicFreq[b.topic] || 0) - (topicFreq[a.topic] || 0))
    .slice(0, 12);

  const data = {
    labels: top.map((d) => d.topic),
    datasets: [{
      label: 'Avg relevance',
      data: top.map((d) => d.avgRelevance),
      backgroundColor: COLORS.success + 'bb',
      borderColor: COLORS.success,
      borderWidth: 1,
      borderRadius: 4,
    }],
  };

  const options = {
    ...defaultBarOptions,
    indexAxis: 'y',
    plugins: { ...defaultBarOptions.plugins, legend: { display: false } },
    scales: {
      x: { beginAtZero: true, max: 6, title: { display: true, text: 'Avg relevance (1–6)' } },
      y: { ticks: { font: { size: 12 } }, grid: { display: false } },
    },
  };

  return <Bar data={data} options={options} />;
}
