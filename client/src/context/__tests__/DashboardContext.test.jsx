import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { DashboardProvider, useDashboard } from '../DashboardContext.jsx';

vi.mock('../../api/api.js', () => ({
  fetchInsights: vi.fn(),
  fetchFilterOptions: vi.fn(),
  fetchStats: vi.fn(),
}));

import { fetchInsights, fetchFilterOptions, fetchStats } from '../../api/api.js';

const MOCK_INSIGHTS = [
  { _id: '1', topic: 'energy', sector: 'Energy', region: 'Asia', intensity: 5, likelihood: 3, relevance: 4 },
  { _id: '2', topic: 'oil', sector: 'Energy', region: 'Europe', intensity: 7, likelihood: 2, relevance: 3 },
];

const MOCK_FILTER_OPTIONS = {
  sectors: ['Energy', 'Finance'],
  topics: ['energy', 'oil'],
  regions: ['Asia', 'Europe'],
  countries: ['India', 'UK'],
  pestles: ['Economic', 'Political'],
  sources: ['Reuters', 'BBC'],
  years: [2020, 2021],
  cities: ['Delhi', 'London'],
};

const MOCK_STATS = {
  avgIntensityBySector: [{ sector: 'Energy', avgIntensity: 6 }],
  avgLikelihoodByRegion: [{ region: 'Asia', avgLikelihood: 3 }],
  avgRelevanceByTopic: [{ topic: 'energy', avgRelevance: 4 }],
  countByPestle: [{ pestle: 'Economic', count: 10 }],
  countByYear: [{ year: 2020, count: 5 }],
  intensityByCountry: [{ country: 'India', avgIntensity: 5 }],
  topicFrequency: [{ topic: 'energy', count: 8 }],
};

function wrapper({ children }) {
  return <DashboardProvider>{children}</DashboardProvider>;
}

beforeEach(() => {
  vi.clearAllMocks();
  fetchInsights.mockResolvedValue(MOCK_INSIGHTS);
  fetchFilterOptions.mockResolvedValue(MOCK_FILTER_OPTIONS);
  fetchStats.mockResolvedValue(MOCK_STATS);
});

describe('DashboardContext', () => {
  describe('Test 1: filter changes trigger re-fetch with updated params', () => {
    it('calls fetchInsights on initial mount with empty filters', async () => {
      const { result } = renderHook(() => useDashboard(), { wrapper });
      await waitFor(() => { expect(fetchInsights).toHaveBeenCalledTimes(1); });
      expect(fetchInsights).toHaveBeenCalledWith({
        endYear: '', startYear: '', topic: '', sector: '', region: '',
        pestle: '', source: '', swot: '', country: '', city: '', impact: '',
      });
    });

    it('calls fetchInsights again when setFilter is called with a new value', async () => {
      const { result } = renderHook(() => useDashboard(), { wrapper });
      await waitFor(() => { expect(fetchInsights).toHaveBeenCalledTimes(1); });
      const callCountBefore = fetchInsights.mock.calls.length;
      act(() => { result.current.setFilter('sector', 'Energy'); });
      await waitFor(() => { expect(fetchInsights.mock.calls.length).toBeGreaterThan(callCountBefore); });
    });

    it('calls fetchInsights with the updated filter value after setFilter', async () => {
      const { result } = renderHook(() => useDashboard(), { wrapper });
      await waitFor(() => { expect(fetchInsights).toHaveBeenCalledTimes(1); });
      act(() => { result.current.setFilter('sector', 'Energy'); });
      await waitFor(() => { expect(fetchInsights).toHaveBeenCalledTimes(2); });
      expect(fetchInsights.mock.calls[1][0].sector).toBe('Energy');
    });

    it('reflects the updated filter in context after setFilter', async () => {
      const { result } = renderHook(() => useDashboard(), { wrapper });
      await waitFor(() => { expect(fetchInsights).toHaveBeenCalledTimes(1); });
      act(() => { result.current.setFilter('region', 'Asia'); });
      await waitFor(() => { expect(result.current.filters.region).toBe('Asia'); });
    });

    it('calls fetchInsights with all other filter dimensions unchanged after a single setFilter', async () => {
      const { result } = renderHook(() => useDashboard(), { wrapper });
      await waitFor(() => { expect(fetchInsights).toHaveBeenCalledTimes(1); });
      act(() => { result.current.setFilter('topic', 'energy'); });
      await waitFor(() => { expect(fetchInsights).toHaveBeenCalledTimes(2); });
      const callArg = fetchInsights.mock.calls[1][0];
      expect(callArg.topic).toBe('energy');
      expect(callArg.sector).toBe('');
      expect(callArg.region).toBe('');
      expect(callArg.country).toBe('');
      expect(callArg.pestle).toBe('');
      expect(callArg.source).toBe('');
      expect(callArg.endYear).toBe('');
      expect(callArg.city).toBe('');
    });
  });

  describe('Test 2: clearFilters resets all filter dimensions to ""', () => {
    it('resets all filter dimensions to "" when clearFilters is called', async () => {
      const { result } = renderHook(() => useDashboard(), { wrapper });
      await waitFor(() => { expect(fetchInsights).toHaveBeenCalledTimes(1); });
      act(() => { result.current.setFilter('sector', 'Energy'); });
      await waitFor(() => { expect(result.current.filters.sector).toBe('Energy'); });
      act(() => { result.current.setFilter('region', 'Asia'); });
      await waitFor(() => { expect(result.current.filters.region).toBe('Asia'); });
      act(() => { result.current.clearFilters(); });
      await waitFor(() => {
        const { filters } = result.current;
        expect(filters.endYear).toBe('');
        expect(filters.topic).toBe('');
        expect(filters.sector).toBe('');
        expect(filters.region).toBe('');
        expect(filters.pestle).toBe('');
        expect(filters.source).toBe('');
        expect(filters.swot).toBe('');
        expect(filters.country).toBe('');
        expect(filters.city).toBe('');
      });
    });

    it('triggers a new fetchInsights call after clearFilters', async () => {
      const { result } = renderHook(() => useDashboard(), { wrapper });
      await waitFor(() => { expect(fetchInsights).toHaveBeenCalledTimes(1); });
      act(() => { result.current.setFilter('sector', 'Finance'); });
      await waitFor(() => { expect(fetchInsights).toHaveBeenCalledTimes(2); });
      const callCountBeforeClear = fetchInsights.mock.calls.length;
      act(() => { result.current.clearFilters(); });
      await waitFor(() => { expect(fetchInsights.mock.calls.length).toBeGreaterThan(callCountBeforeClear); });
    });

    it('calls fetchInsights with all-empty filters after clearFilters', async () => {
      const { result } = renderHook(() => useDashboard(), { wrapper });
      await waitFor(() => { expect(fetchInsights).toHaveBeenCalledTimes(1); });
      act(() => { result.current.setFilter('country', 'India'); });
      await waitFor(() => { expect(fetchInsights).toHaveBeenCalledTimes(2); });
      act(() => { result.current.clearFilters(); });
      await waitFor(() => { expect(fetchInsights).toHaveBeenCalledTimes(3); });
      const lastCallArg = fetchInsights.mock.calls[fetchInsights.mock.calls.length - 1][0];
      expect(lastCallArg).toEqual({
        endYear: '', startYear: '', topic: '', sector: '', region: '',
        pestle: '', source: '', swot: '', country: '', city: '', impact: '',
      });
    });
  });

  describe('useDashboard guard', () => {
    it('throws an error when used outside DashboardProvider', () => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => { renderHook(() => useDashboard()); }).toThrow('useDashboard must be used within a DashboardProvider');
      consoleError.mockRestore();
    });
  });
});
