import { useState, useCallback } from 'react';

const INITIAL_FILTER_STATE = {
  endYear: '',
  startYear: '',
  topic: '',
  sector: '',
  region: '',
  pestle: '',
  source: '',
  swot: '',
  country: '',
  city: '',
  impact: '',
};

export function useFilters() {
  const [filters, setFilters] = useState({ ...INITIAL_FILTER_STATE });

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({ ...INITIAL_FILTER_STATE });
  }, []);

  return { filters, setFilter, clearFilters };
}
