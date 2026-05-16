import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FilterPanel from '../FilterPanel.jsx';
import { DashboardContext } from '../../../context/DashboardContext.jsx';

function renderWithContext(contextValue) {
  return render(
    <DashboardContext.Provider value={contextValue}>
      <FilterPanel />
    </DashboardContext.Provider>
  );
}

const EMPTY_FILTERS = {
  endYear: '', topic: '', sector: '', region: '', pestle: '',
  source: '', swot: '', country: '', city: '',
};

const MOCK_FILTER_OPTIONS = {
  years: [2020, 2021, 2022],
  topics: ['energy', 'oil'],
  sectors: ['Energy', 'Finance', 'Healthcare'],
  regions: ['Asia', 'Europe'],
  pestles: ['Economic', 'Political'],
  sources: ['Reuters', 'BBC'],
  countries: ['India', 'UK'],
  cities: ['Delhi', 'London'],
};

describe('FilterPanel', () => {
  let setFilter;
  let clearFilters;

  beforeEach(() => {
    setFilter = vi.fn();
    clearFilters = vi.fn();
  });

  describe('Test 1: selecting a dropdown value calls setFilter', () => {
    it('calls setFilter("sector", selectedValue) when a sector option is chosen', async () => {
      const user = userEvent.setup();
      renderWithContext({ filters: EMPTY_FILTERS, filterOptions: MOCK_FILTER_OPTIONS, setFilter, clearFilters });
      await user.selectOptions(screen.getByLabelText('Filter by Sector'), 'Energy');
      expect(setFilter).toHaveBeenCalledTimes(1);
      expect(setFilter).toHaveBeenCalledWith('sector', 'Energy');
    });

    it('calls setFilter with the exact value string selected', async () => {
      const user = userEvent.setup();
      renderWithContext({ filters: EMPTY_FILTERS, filterOptions: MOCK_FILTER_OPTIONS, setFilter, clearFilters });
      await user.selectOptions(screen.getByLabelText('Filter by Sector'), 'Finance');
      expect(setFilter).toHaveBeenCalledWith('sector', 'Finance');
    });
  });

  describe('Test 2: clicking "Clear All Filters" calls clearFilters', () => {
    it('calls clearFilters when the button is clicked', async () => {
      const user = userEvent.setup();
      renderWithContext({ filters: EMPTY_FILTERS, filterOptions: MOCK_FILTER_OPTIONS, setFilter, clearFilters });
      await user.click(screen.getByRole('button', { name: /clear all filters/i }));
      expect(clearFilters).toHaveBeenCalledTimes(1);
    });

    it('does not call setFilter when the clear button is clicked', async () => {
      const user = userEvent.setup();
      renderWithContext({ filters: EMPTY_FILTERS, filterOptions: MOCK_FILTER_OPTIONS, setFilter, clearFilters });
      await user.click(screen.getByRole('button', { name: /clear all filters/i }));
      expect(setFilter).not.toHaveBeenCalled();
    });
  });
});
