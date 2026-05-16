'use strict';

const fc = require('fast-check');
const Insight = require('../models/Insight');

function expectedYear(end_year, start_year) {
  if (end_year !== null && end_year !== undefined && end_year !== '') return end_year;
  if (start_year !== null && start_year !== undefined && start_year !== '') return start_year;
  return null;
}

const emptyArb = fc.constantFrom(null, undefined, '');
const nonEmptyArb = fc.oneof(
  fc.integer({ min: 1900, max: 2100 }),
  fc.string({ minLength: 1, maxLength: 20 }).filter((s) => s !== '')
);
const anyYearArb = fc.oneof(emptyArb, nonEmptyArb);

describe('Insight year virtual – unit examples', () => {
  test('returns end_year when end_year is a number', () => {
    expect(new Insight({ end_year: 2020, start_year: 2015 }).year).toBe(2020);
  });

  test('returns end_year when end_year is a non-empty string', () => {
    expect(new Insight({ end_year: '2021', start_year: '' }).year).toBe('2021');
  });

  test('returns start_year when end_year is empty string', () => {
    expect(new Insight({ end_year: '', start_year: 2018 }).year).toBe(2018);
  });

  test('returns start_year when end_year is null', () => {
    expect(new Insight({ end_year: null, start_year: '2019' }).year).toBe('2019');
  });

  test('returns null when both are empty strings', () => {
    expect(new Insight({ end_year: '', start_year: '' }).year).toBeNull();
  });

  test('returns null when both are null', () => {
    expect(new Insight({ end_year: null, start_year: null }).year).toBeNull();
  });

  test('returns null when both are undefined', () => {
    expect(new Insight({}).year).toBeNull();
  });
});

describe('Insight year virtual – property tests', () => {
  test('returns end_year when end_year is non-empty', () => {
    fc.assert(
      fc.property(nonEmptyArb, anyYearArb, (end_year, start_year) => {
        const doc = new Insight({ end_year, start_year });
        expect(doc.year).toBe(end_year);
        expect(doc.year).toBe(expectedYear(end_year, start_year));
      }),
      { numRuns: 100 }
    );
  });

  test('returns start_year when end_year is empty and start_year is non-empty', () => {
    fc.assert(
      fc.property(emptyArb, nonEmptyArb, (end_year, start_year) => {
        const doc = new Insight({ end_year, start_year });
        expect(doc.year).toBe(start_year);
        expect(doc.year).toBe(expectedYear(end_year, start_year));
      }),
      { numRuns: 100 }
    );
  });

  test('returns null when both are empty', () => {
    fc.assert(
      fc.property(emptyArb, emptyArb, (end_year, start_year) => {
        const doc = new Insight({ end_year, start_year });
        expect(doc.year).toBeNull();
      }),
      { numRuns: 100 }
    );
  });

  test('virtual always matches reference implementation for any input', () => {
    fc.assert(
      fc.property(anyYearArb, anyYearArb, (end_year, start_year) => {
        expect(new Insight({ end_year, start_year }).year).toBe(expectedYear(end_year, start_year));
      }),
      { numRuns: 200 }
    );
  });
});
