import { useDashboard } from '../../context/DashboardContext.jsx';
import FilterBadge from '../ui/FilterBadge.jsx';

const FILTER_CONFIG = [
  { key: 'endYear', label: 'End Year', optionsKey: 'years' },
  { key: 'startYear', label: 'Start Year', optionsKey: 'startYears' },
  { key: 'topic', label: 'Topic', optionsKey: 'topics' },
  { key: 'sector', label: 'Sector', optionsKey: 'sectors' },
  { key: 'region', label: 'Region', optionsKey: 'regions' },
  { key: 'pestle', label: 'PESTLE', optionsKey: 'pestles' },
  { key: 'source', label: 'Source', optionsKey: 'sources' },
  { key: 'swot', label: 'SWOT', optionsKey: 'swots' },
  { key: 'country', label: 'Country', optionsKey: 'countries' },
  { key: 'city', label: 'City', optionsKey: 'cities' },
  { key: 'impact', label: 'Impact', optionsKey: 'impacts' },
];

export default function FilterPanel() {
  const { filters, filterOptions, setFilter, clearFilters } = useDashboard();

  const activeFilters = FILTER_CONFIG.filter(({ key }) => filters[key] !== '');

  return (
    <nav className="filter-panel" aria-label="Dashboard filters">
      <p className="filter-panel__title">Filters</p>

      {activeFilters.length > 0 && (
        <div className="filter-panel__badges" aria-label="Active filters">
          {activeFilters.map(({ key, label }) => (
            <FilterBadge
              key={key}
              label={label}
              value={filters[key]}
              onRemove={() => setFilter(key, '')}
            />
          ))}
        </div>
      )}

      {FILTER_CONFIG.map(({ key, label, optionsKey }) => {
        const options = filterOptions[optionsKey] ?? [];
        return (
          <div key={key} className="filter-panel__group">
            <label className="filter-panel__label" htmlFor={`filter-${key}`}>
              {label}
            </label>
            <select
              id={`filter-${key}`}
              className="filter-panel__select"
              value={filters[key]}
              onChange={(e) => setFilter(key, e.target.value)}
              aria-label={`Filter by ${label}`}
            >
              <option value="">All {label}</option>
              {options.map((opt) => (
                <option key={opt} value={String(opt)}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        );
      })}

      <button
        className="filter-panel__clear-btn"
        type="button"
        onClick={clearFilters}
        aria-label="Clear all filters"
      >
        Clear All Filters
      </button>
    </nav>
  );
}
