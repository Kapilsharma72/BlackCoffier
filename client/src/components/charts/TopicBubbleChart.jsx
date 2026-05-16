import { useRef, useEffect, useState } from 'react';
import * as d3 from 'd3';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { groupBy, mean } from '../../utils/dataHelpers.js';
import { SERIES_PALETTE } from '../../utils/chartConfigs.js';

const W = 900;
const H = 600;

export default function TopicBubbleChart() {
  const { insights } = useDashboard();
  const svgRef = useRef(null);
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, topic: '', count: 0, avgIntensity: 0 });

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    if (!insights || insights.length === 0) return;

    const grouped = groupBy(insights, 'topic');
    const nodes = Object.entries(grouped)
      .filter(([t]) => t && t.trim() !== '' && t !== 'undefined')
      .map(([topic, items]) => ({
        topic,
        count: items.length,
        avgIntensity: mean(items.map((d) => d.intensity)),
      }));

    if (nodes.length === 0) return;

    const maxCount = d3.max(nodes, (d) => d.count) || 1;
    const rScale = d3.scaleSqrt().domain([1, maxCount]).range([10, 60]);

    nodes.forEach((d, i) => {
      d.r = rScale(d.count);
      d.color = SERIES_PALETTE[i % SERIES_PALETTE.length];
      d.x = W / 2 + (Math.random() - 0.5) * 80;
      d.y = H / 2 + (Math.random() - 0.5) * 80;
    });

    const simulation = d3
      .forceSimulation(nodes)
      .force('center', d3.forceCenter(W / 2, H / 2))
      .force('charge', d3.forceManyBody().strength(3))
      .force('collide', d3.forceCollide((d) => d.r + 2).strength(0.9).iterations(3))
      .stop();

    for (let i = 0; i < 300; i++) simulation.tick();

    const PAD = 4;
    nodes.forEach((d) => {
      d.x = Math.max(d.r + PAD, Math.min(W - d.r - PAD, d.x));
      d.y = Math.max(d.r + PAD, Math.min(H - d.r - PAD, d.y));
    });

    const g = svg.append('g');
    const node = g
      .selectAll('g.bnode')
      .data(nodes)
      .join('g')
      .attr('class', 'bnode')
      .attr('transform', (d) => `translate(${d.x},${d.y})`)
      .style('cursor', 'pointer');

    node.append('circle')
      .attr('r', (d) => d.r)
      .attr('fill', (d) => d.color + 'cc')
      .attr('stroke', (d) => d.color)
      .attr('stroke-width', 1.5);

    node.append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .attr('font-size', (d) => Math.max(8, Math.min(13, d.r * 0.38)) + 'px')
      .attr('fill', '#1f2937')
      .attr('pointer-events', 'none')
      .text((d) => {
        if (d.r < 20) return '';
        const maxChars = Math.floor((d.r * 2) / 7);
        return d.topic.length > maxChars ? d.topic.slice(0, maxChars - 1) + '…' : d.topic;
      });

    node
      .on('mouseenter', function (event, d) {
        d3.select(this).select('circle').attr('stroke-width', 3).attr('stroke', '#1e293b');
        setTooltip({ visible: true, x: event.clientX, y: event.clientY, topic: d.topic, count: d.count, avgIntensity: d.avgIntensity.toFixed(2) });
      })
      .on('mousemove', (event) => {
        setTooltip((t) => ({ ...t, x: event.clientX, y: event.clientY }));
      })
      .on('mouseleave', function () {
        d3.select(this).select('circle').attr('stroke-width', 1.5).attr('stroke', (d) => d.color);
        setTooltip((t) => ({ ...t, visible: false }));
      });

    return () => simulation.stop();
  }, [insights]);

  if (!insights || insights.length === 0) return null;

  return (
    <div className="bubble-chart-wrap">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
        aria-label="Topic Frequency Bubble Chart"
      />
      {tooltip.visible && (
        <div className="bubble-tooltip" style={{ left: tooltip.x + 14, top: tooltip.y - 70 }}>
          <div><strong>Topic:</strong> {tooltip.topic}</div>
          <div><strong>Count:</strong> {tooltip.count}</div>
          <div><strong>Avg intensity:</strong> {tooltip.avgIntensity}</div>
        </div>
      )}
    </div>
  );
}
