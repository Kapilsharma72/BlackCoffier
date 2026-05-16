import { useState, useEffect } from 'react';
import { fetchInsights } from '../api/api.js';

export function useInsights(filters) {
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadInsights() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchInsights(filters);
        if (!cancelled) setInsights(data);
      } catch (err) {
        if (!cancelled) setError(err?.response?.data?.error || err?.message || 'Failed to fetch insights');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadInsights();
    return () => { cancelled = true; };
  }, [filters]);

  return { insights, loading, error };
}
