import { useState, useEffect, useMemo } from 'react';
import { ComposableMap, Geographies, Geography } from 'react-simple-maps';
import { scaleSequential } from 'd3-scale';
import { interpolateYlOrRd } from 'd3-scale-chromatic';
import { useDashboard } from '../../context/DashboardContext.jsx';
import { fetchCountryIntensity } from '../../api/api.js';

const GEO_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

const COUNTRY_NAME_MAP = {
  'United States of America': 'United States of America',
  USA: 'United States of America',
  US: 'United States of America',
  'United States': 'United States of America',
  UK: 'United Kingdom',
  'Great Britain': 'United Kingdom',
  England: 'United Kingdom',
  Russia: 'Russia',
  'Russian Federation': 'Russia',
  Iran: 'Iran',
  Brazil: 'Brazil',
  India: 'India',
  China: 'China',
  Germany: 'Germany',
  France: 'France',
  Japan: 'Japan',
  Australia: 'Australia',
  Canada: 'Canada',
  Mexico: 'Mexico',
  Nigeria: 'Nigeria',
  'Saudi Arabia': 'Saudi Arabia',
  Egypt: 'Egypt',
  Libya: 'Libya',
  Angola: 'Angola',
  Ukraine: 'Ukraine',
  Iraq: 'Iraq',
  Indonesia: 'Indonesia',
  Lebanon: 'Lebanon',
  Kuwait: 'Kuwait',
  Spain: 'Spain',
  Austria: 'Austria',
  Colombia: 'Colombia',
  Kazakhstan: 'Kazakhstan',
  Azerbaijan: 'Azerbaijan',
  'South Africa': 'South Africa',
  Venezuela: 'Venezuela',
  Niger: 'Niger',
};

function normalizeName(name) {
  if (!name) return '';
  const trimmed = name.trim();
  return COUNTRY_NAME_MAP[trimmed] || trimmed;
}

export default function WorldMap() {
  const { filters } = useDashboard();
  const [countryData, setCountryData] = useState([]);
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, name: '', value: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchCountryIntensity(filters)
      .then((data) => {
        if (!cancelled) {
          setCountryData(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [filters]);

  const intensityMap = useMemo(() => {
    const map = {};
    for (const { country, avgIntensity } of countryData) {
      if (country) map[normalizeName(country)] = avgIntensity;
    }
    return map;
  }, [countryData]);

  const values = Object.values(intensityMap);
  const minVal = values.length ? Math.min(...values) : 0;
  const maxVal = values.length ? Math.max(...values) : 10;
  const colorScale = scaleSequential(interpolateYlOrRd).domain([minVal, maxVal]);
  const gradient = `linear-gradient(to right, ${interpolateYlOrRd(0)}, ${interpolateYlOrRd(0.5)}, ${interpolateYlOrRd(1)})`;

  if (loading) {
    return <div className="map-loading">Loading map data…</div>;
  }

  return (
    <div className="map-container">
      <div className="map-legend" aria-label="Intensity scale legend">
        <span className="map-legend__title">Avg intensity</span>
        <div className="map-legend__bar" style={{ background: gradient }} />
        <div className="map-legend__labels">
          <span>{minVal.toFixed(1)}</span>
          <span>{maxVal.toFixed(1)}</span>
        </div>
        <span className="map-legend__meta">{values.length} countries</span>
      </div>

      <ComposableMap projectionConfig={{ scale: 147, center: [0, 10] }} className="map-svg">
        <Geographies geography={GEO_URL}>
          {({ geographies }) =>
            geographies.map((geo) => {
              const geoName = geo.properties.name;
              const val = intensityMap[geoName];
              const fill = val !== undefined ? colorScale(val) : '#e8ecf1';
              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={fill}
                  stroke="#fff"
                  strokeWidth={0.4}
                  style={{
                    default: { outline: 'none' },
                    hover: { outline: 'none', fill: '#6366f1', cursor: 'pointer' },
                    pressed: { outline: 'none' },
                  }}
                  onMouseEnter={(e) =>
                    setTooltip({
                      visible: true,
                      x: e.clientX,
                      y: e.clientY,
                      name: geoName,
                      value: val !== undefined ? val.toFixed(2) : null,
                    })
                  }
                  onMouseMove={(e) => setTooltip((t) => ({ ...t, x: e.clientX, y: e.clientY }))}
                  onMouseLeave={() => setTooltip((t) => ({ ...t, visible: false }))}
                />
              );
            })
          }
        </Geographies>
      </ComposableMap>

      {tooltip.visible && (
        <div className="map-tooltip" style={{ left: tooltip.x + 12, top: tooltip.y - 48 }}>
          <strong>{tooltip.name}</strong>
          {tooltip.value !== null ? (
            <span>Intensity: {tooltip.value}</span>
          ) : (
            <span className="map-tooltip__muted">No data for current filters</span>
          )}
        </div>
      )}
    </div>
  );
}
