import { createContext, useContext, useState, useEffect } from 'react';
import { useFilters } from '../hooks/useFilters.js';
import { useInsights } from '../hooks/useInsights.js';
import { fetchFilterOptions, fetchStats } from '../api/api.js';

const DashboardContext = createContext(null);

export function DashboardProvider({ children }) {
  const { filters, setFilter, clearFilters } = useFilters();
  const { insights, loading: insightsLoading, error: insightsError } = useInsights(filters);

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState(null);
  const [filterOptions, setFilterOptions] = useState({});

  useEffect(() => {
    let cancelled = false;
    async function loadStats() {
      setStatsLoading(true);
      setStatsError(null);
      try {
        const data = await fetchStats(filters);
        if (!cancelled) setStats(data);
      } catch (err) {
        if (!cancelled) setStatsError(err?.response?.data?.error || err?.message || 'Failed to fetch stats');
      } finally {
        if (!cancelled) setStatsLoading(false);
      }
    }
    loadStats();
    return () => { cancelled = true; };
  }, [filters]);

  useEffect(() => {
    let cancelled = false;
    async function loadFilterOptions() {
      try {
        const data = await fetchFilterOptions();
        if (!cancelled) setFilterOptions(data);
      } catch (err) {
        console.error('Failed to fetch filter options:', err);
      }
    }
    loadFilterOptions();
    return () => { cancelled = true; };
  }, []);

  const value = {
    filters,
    insights,
    stats,
    filterOptions,
    loading: insightsLoading || statsLoading,
    error: insightsError || statsError || null,
    setFilter,
    clearFilters,
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (context === null) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
}

export { DashboardContext };
