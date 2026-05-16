import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
});

function buildParams(filters = {}) {
  return Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== '' && value != null)
  );
}

export async function fetchInsights(filters = {}) {
  const response = await apiClient.get('/api/insights', { params: buildParams(filters) });
  return response.data;
}

export async function fetchFilterOptions() {
  const response = await apiClient.get('/api/insights/filters');
  return response.data;
}

export async function fetchStats(filters = {}) {
  const response = await apiClient.get('/api/insights/stats', { params: buildParams(filters) });
  return response.data;
}

export async function fetchCountryIntensity(filters = {}) {
  const response = await apiClient.get('/api/insights/country-intensity', {
    params: buildParams(filters),
  });
  return response.data;
}
