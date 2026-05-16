import { DashboardProvider, useDashboard } from './context/DashboardContext.jsx';
import Navbar from './components/layout/Navbar.jsx';
import Sidebar from './components/layout/Sidebar.jsx';
import NoDataMessage from './components/ui/NoDataMessage.jsx';
import StatCard from './components/ui/StatCard.jsx';
import FilterBadge from './components/ui/FilterBadge.jsx';
import ChartCard from './components/ui/ChartCard.jsx';
import DashboardSection from './components/ui/DashboardSection.jsx';
import IntensityBarChart from './components/charts/IntensityBarChart.jsx';
import PestleDonutChart from './components/charts/PestleDonutChart.jsx';
import YearTrendChart from './components/charts/YearTrendChart.jsx';
import LikelihoodRadarChart from './components/charts/LikelihoodRadarChart.jsx';
import TopicBubbleChart from './components/charts/TopicBubbleChart.jsx';
import WorldMap from './components/charts/WorldMap.jsx';
import CountryIntensityMap from './components/charts/CountryIntensityMap.jsx';
import RegionScatterPlot from './components/charts/RegionScatterPlot.jsx';
import RelevanceTopicChart from './components/charts/RelevanceTopicChart.jsx';
import CityBarChart from './components/charts/CityBarChart.jsx';
import SwotChart from './components/charts/SwotChart.jsx';
import ImpactChart from './components/charts/ImpactChart.jsx';
import SourceBarChart from './components/charts/SourceBarChart.jsx';
import MetricsGroupedChart from './components/charts/MetricsGroupedChart.jsx';
import InsightPreviewTable from './components/insights/InsightPreviewTable.jsx';
import { mean, formatNumber } from './utils/dataHelpers.js';

const FILTER_LABELS = {
  endYear: 'End Year',
  startYear: 'Start Year',
  topic: 'Topic',
  sector: 'Sector',
  region: 'Region',
  pestle: 'PESTLE',
  source: 'Source',
  swot: 'SWOT',
  country: 'Country',
  city: 'City',
  impact: 'Impact',
};

function FilterBadgesBar({ filters, setFilter }) {
  const active = Object.entries(filters).filter(([, v]) => v && v !== '');
  if (!active.length) return null;
  return (
    <div className="filter-badges-container">
      {active.map(([key, value]) => (
        <FilterBadge
          key={key}
          label={FILTER_LABELS[key] || key}
          value={value}
          onRemove={() => setFilter(key, '')}
        />
      ))}
    </div>
  );
}

function DashboardContent() {
  const { loading, error, insights, filters, setFilter } = useDashboard();

  if (loading) {
    return (
      <div className="spinner-wrapper">
        <div className="spinner" />
        <p>Loading insights from MongoDB…</p>
      </div>
    );
  }

  if (error) return <div className="error-banner" role="alert">{error}</div>;
  if (!insights?.length) return <NoDataMessage />;

  const avgIntensity = formatNumber(mean(insights.map((d) => d.intensity)), 1);
  const avgLikelihood = formatNumber(mean(insights.map((d) => d.likelihood)), 1);
  const avgRelevance = formatNumber(mean(insights.map((d) => d.relevance)), 1);

  return (
    <>
      <FilterBadgesBar filters={filters} setFilter={setFilter} />

      <div className="stat-cards">
        <StatCard variant="count" label="Matching insights" value={insights.length} />
        <StatCard variant="intensity" label="Avg intensity" value={avgIntensity} />
        <StatCard variant="likelihood" label="Avg likelihood" value={avgLikelihood} />
        <StatCard variant="relevance" label="Avg relevance" value={avgRelevance} />
      </div>

      <DashboardSection
        title="Core metrics"
        description="Compare intensity, likelihood, and relevance across the busiest sectors in your current filter."
      >
        <ChartCard title="Intensity, likelihood & relevance by sector" subtitle="Top 7 sectors by volume">
          <div className="chart-canvas-wrapper chart-canvas-wrapper--tall">
            <MetricsGroupedChart />
          </div>
        </ChartCard>
        <ChartCard title="Avg intensity by sector" subtitle="Top 10 sectors — horizontal bars">
          <div className="chart-canvas-wrapper">
            <IntensityBarChart />
          </div>
        </ChartCard>
      </DashboardSection>

      <DashboardSection
        title="Strategy & classification"
        description="PESTLE, SWOT, impact level, and leading news sources."
      >
        <ChartCard title="PESTLE breakdown" subtitle="Political, economic, social, and industry tags">
          <div className="chart-canvas-wrapper">
            <PestleDonutChart />
          </div>
        </ChartCard>
        <ChartCard title="SWOT profile" subtitle="Derived from intensity, likelihood, relevance & impact">
          <div className="chart-canvas-wrapper">
            <SwotChart />
          </div>
        </ChartCard>
        <ChartCard title="Impact distribution" subtitle="How many insights sit at each impact level">
          <div className="chart-canvas-wrapper">
            <ImpactChart />
          </div>
        </ChartCard>
        <ChartCard title="Top sources" subtitle="Where filtered articles originate">
          <div className="chart-canvas-wrapper">
            <SourceBarChart />
          </div>
        </ChartCard>
      </DashboardSection>

      <DashboardSection
        title="Time & topics"
        description="When insights peak, and which topics dominate the conversation."
      >
        <ChartCard title="Timeline" subtitle="Insight count by end year (2000–2035)">
          <div className="chart-canvas-wrapper">
            <YearTrendChart />
          </div>
        </ChartCard>
        <ChartCard title="Likelihood by region" subtitle="Radar view — top 8 regions">
          <div className="chart-canvas-wrapper chart-canvas-wrapper--tall">
            <LikelihoodRadarChart />
          </div>
        </ChartCard>
        <ChartCard
          title="Topic landscape"
          subtitle="D3 force bubble — size = frequency, color = topic. Hover for details."
          fullWidth
        >
          <TopicBubbleChart />
        </ChartCard>
        <ChartCard title="Relevance by topic" subtitle="Top 12 topics — easier to read than a crowded line chart">
          <div className="chart-canvas-wrapper">
            <RelevanceTopicChart />
          </div>
        </ChartCard>
      </DashboardSection>

      <DashboardSection
        title="Geography"
        description="Country and city patterns for the filtered dataset."
      >
        <ChartCard
          title="Global intensity map"
          subtitle="Darker red = higher average intensity. Grey = no data for current filters."
          fullWidth
        >
          <WorldMap />
        </ChartCard>
        <ChartCard title="Top countries" subtitle="Highest mean intensity">
          <div className="chart-canvas-wrapper">
            <CountryIntensityMap />
          </div>
        </ChartCard>
        <ChartCard title="Cities mentioned" subtitle="Parsed from article titles & summaries">
          <div className="chart-canvas-wrapper">
            <CityBarChart />
          </div>
        </ChartCard>
      </DashboardSection>

      <DashboardSection
        title="Relationships"
        description="How likelihood and relevance move together, plus a sample of raw records."
      >
        <ChartCard title="Likelihood vs relevance" subtitle="Colored by region — hover points">
          <div className="chart-canvas-wrapper chart-canvas-wrapper--tall">
            <RegionScatterPlot />
          </div>
        </ChartCard>
        <ChartCard title="Sample records" subtitle="First rows from the filtered MongoDB query" fullWidth>
          <InsightPreviewTable />
        </ChartCard>
      </DashboardSection>
    </>
  );
}

export default function App() {
  return (
    <DashboardProvider>
      <div className="app">
        <Navbar />
        <div className="layout">
          <Sidebar />
          <main className="main-content">
            <DashboardContent />
          </main>
        </div>
      </div>
    </DashboardProvider>
  );
}
