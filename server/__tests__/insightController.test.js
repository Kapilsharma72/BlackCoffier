'use strict';

const fc = require('fast-check');
const { buildFilter, extractDistinctValues } = require('../controllers/insightController');

function matchesFilter(doc, query) {
  const stringFields = ['sector', 'topic', 'region', 'country', 'pestle', 'source', 'city', 'swot'];
  for (const field of stringFields) {
    const value = query[field];
    if (value !== undefined && value !== '') {
      const docValue = doc[field];
      if (typeof docValue !== 'string') return false;
      if (!docValue.toLowerCase().includes(value.toLowerCase())) return false;
    }
  }
  if (query.endYear !== undefined && query.endYear !== '') {
    if (doc.end_year !== Number(query.endYear)) return false;
  }
  return true;
}

function applyMongooseFilter(doc, filter) {
  for (const [field, condition] of Object.entries(filter)) {
    const docValue = doc[field];
    if (condition !== null && typeof condition === 'object' && condition.$regex !== undefined) {
      const flags = condition.$options && condition.$options.includes('i') ? 'i' : '';
      const re = new RegExp(condition.$regex, flags);
      if (typeof docValue !== 'string' || !re.test(docValue)) return false;
    } else {
      if (docValue !== condition) return false;
    }
  }
  return true;
}

const simpleStringArb = fc
  .string({ minLength: 1, maxLength: 20 })
  .filter((s) => s.trim().length > 0 && !/[\\^$.*+?()[\]{}|]/.test(s));

const insightDocArb = fc.record({
  sector:   fc.oneof(simpleStringArb, fc.constant('')),
  topic:    fc.oneof(simpleStringArb, fc.constant('')),
  region:   fc.oneof(simpleStringArb, fc.constant('')),
  country:  fc.oneof(simpleStringArb, fc.constant('')),
  pestle:   fc.oneof(simpleStringArb, fc.constant('')),
  source:   fc.oneof(simpleStringArb, fc.constant('')),
  city:     fc.oneof(simpleStringArb, fc.constant('')),
  end_year: fc.oneof(fc.integer({ min: 2000, max: 2030 }), fc.constant('')),
});

const insightArrayArb = fc.array(insightDocArb, { minLength: 0, maxLength: 20 });

describe('buildFilter – unit examples', () => {
  test('returns empty filter when query is empty', () => {
    expect(buildFilter({})).toEqual({});
  });

  test('returns empty filter when all params are empty strings', () => {
    expect(buildFilter({ sector: '', topic: '', endYear: '' })).toEqual({});
  });

  test('builds regex filter for sector', () => {
    expect(buildFilter({ sector: 'Energy' }).sector).toEqual({ $regex: 'Energy', $options: 'i' });
  });

  test('builds regex filter for topic', () => {
    expect(buildFilter({ topic: 'oil' }).topic).toEqual({ $regex: 'oil', $options: 'i' });
  });

  test('builds regex filter for region', () => {
    expect(buildFilter({ region: 'Africa' }).region).toEqual({ $regex: 'Africa', $options: 'i' });
  });

  test('builds regex filter for country', () => {
    expect(buildFilter({ country: 'Nigeria' }).country).toEqual({ $regex: 'Nigeria', $options: 'i' });
  });

  test('builds regex filter for pestle', () => {
    expect(buildFilter({ pestle: 'Economic' }).pestle).toEqual({ $regex: 'Economic', $options: 'i' });
  });

  test('builds regex filter for source', () => {
    expect(buildFilter({ source: 'EIA' }).source).toEqual({ $regex: 'EIA', $options: 'i' });
  });

  test('builds regex filter for city', () => {
    expect(buildFilter({ city: 'Lagos' }).city).toEqual({ $regex: 'Lagos', $options: 'i' });
  });

  test('builds numeric equality filter for endYear', () => {
    expect(buildFilter({ endYear: '2025' }).end_year).toBe(2025);
  });

  test('parses endYear as Number', () => {
    const filter = buildFilter({ endYear: '2016' });
    expect(typeof filter.end_year).toBe('number');
    expect(filter.end_year).toBe(2016);
  });

  test('combines multiple filters', () => {
    const filter = buildFilter({ sector: 'Energy', region: 'Africa', endYear: '2020' });
    expect(filter.sector).toEqual({ $regex: 'Energy', $options: 'i' });
    expect(filter.region).toEqual({ $regex: 'Africa', $options: 'i' });
    expect(filter.end_year).toBe(2020);
    expect(filter.topic).toBeUndefined();
  });

  test('does not add field for undefined param', () => {
    const filter = buildFilter({ sector: 'Energy' });
    expect(filter.topic).toBeUndefined();
    expect(filter.end_year).toBeUndefined();
  });
});

describe('buildFilter – filter conjunction AND semantics', () => {
  test('every document matching the filter satisfies all conditions', () => {
    fc.assert(
      fc.property(
        insightArrayArb,
        fc.record({
          sector:  fc.oneof(simpleStringArb, fc.constant('')),
          topic:   fc.oneof(simpleStringArb, fc.constant('')),
          region:  fc.oneof(simpleStringArb, fc.constant('')),
          country: fc.oneof(simpleStringArb, fc.constant('')),
          pestle:  fc.oneof(simpleStringArb, fc.constant('')),
          source:  fc.oneof(simpleStringArb, fc.constant('')),
          city:    fc.oneof(simpleStringArb, fc.constant('')),
          endYear: fc.oneof(fc.integer({ min: 2000, max: 2030 }).map(String), fc.constant('')),
        }),
        (docs, query) => {
          const filter = buildFilter(query);
          const matched = docs.filter((doc) => applyMongooseFilter(doc, filter));
          for (const doc of matched) {
            expect(matchesFilter(doc, query)).toBe(true);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  test('no document failing any condition appears in results', () => {
    fc.assert(
      fc.property(
        insightArrayArb,
        fc.record({
          sector:  fc.oneof(simpleStringArb, fc.constant('')),
          endYear: fc.oneof(fc.integer({ min: 2000, max: 2030 }).map(String), fc.constant('')),
        }),
        (docs, query) => {
          const filter = buildFilter(query);
          const unmatched = docs.filter((doc) => !applyMongooseFilter(doc, filter));
          for (const doc of unmatched) {
            expect(matchesFilter(doc, query)).toBe(false);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('buildFilter – case-insensitive string filter', () => {
  const STRING_FILTER_FIELDS = ['sector', 'topic', 'region', 'country', 'pestle', 'source', 'city'];

  test('includes documents matching filter value regardless of case', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...STRING_FILTER_FIELDS),
        simpleStringArb,
        (field, value) => {
          const filter = buildFilter({ [field]: value });
          expect(applyMongooseFilter({ [field]: value }, filter)).toBe(true);
          expect(applyMongooseFilter({ [field]: value.toUpperCase() }, filter)).toBe(true);
          expect(applyMongooseFilter({ [field]: value.toLowerCase() }, filter)).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  test('excludes documents whose field does not match filter value', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...STRING_FILTER_FIELDS),
        simpleStringArb,
        simpleStringArb,
        (field, filterValue, docValue) => {
          fc.pre(
            !docValue.toLowerCase().includes(filterValue.toLowerCase()) &&
            !filterValue.toLowerCase().includes(docValue.toLowerCase())
          );
          const filter = buildFilter({ [field]: filterValue });
          expect(applyMongooseFilter({ [field]: docValue }, filter)).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });

  test('filter object always uses $regex with case-insensitive flag', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...STRING_FILTER_FIELDS),
        simpleStringArb,
        (field, value) => {
          const filter = buildFilter({ [field]: value });
          expect(filter[field].$regex).toBe(value);
          expect(filter[field].$options).toBe('i');
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('extractDistinctValues – unit examples', () => {
  test('filters out null values', () => {
    expect(extractDistinctValues([null, 'Africa', null])).toEqual(['Africa']);
  });

  test('filters out undefined values', () => {
    expect(extractDistinctValues([undefined, 'Energy'])).toEqual(['Energy']);
  });

  test('filters out empty strings', () => {
    expect(extractDistinctValues(['', 'Oil', ''])).toEqual(['Oil']);
  });

  test('sorts strings ascending', () => {
    expect(extractDistinctValues(['Zebra', 'Apple', 'Mango'])).toEqual(['Apple', 'Mango', 'Zebra']);
  });

  test('sorts numbers numerically ascending', () => {
    expect(extractDistinctValues([2025, 2016, 2020])).toEqual([2016, 2020, 2025]);
  });

  test('returns empty array when all values are empty/null', () => {
    expect(extractDistinctValues(['', null, undefined])).toEqual([]);
  });

  test('returns empty array for empty input', () => {
    expect(extractDistinctValues([])).toEqual([]);
  });

  test('handles mixed empty and valid strings', () => {
    expect(extractDistinctValues(['', 'B', null, 'A', undefined])).toEqual(['A', 'B']);
  });
});

describe('extractDistinctValues – property tests', () => {
  const rawStringValuesArb = fc.array(
    fc.oneof(fc.string({ minLength: 1, maxLength: 20 }), fc.constant(''), fc.constant(null), fc.constant(undefined)),
    { minLength: 0, maxLength: 30 }
  );

  const rawNumberValuesArb = fc.array(
    fc.oneof(fc.integer({ min: 2000, max: 2030 }), fc.constant(null), fc.constant(undefined), fc.constant('')),
    { minLength: 0, maxLength: 30 }
  );

  test('result contains no empty strings, nulls, or undefineds (string input)', () => {
    fc.assert(
      fc.property(rawStringValuesArb, (values) => {
        const result = extractDistinctValues(values);
        for (const v of result) {
          expect(v).not.toBeNull();
          expect(v).not.toBeUndefined();
          expect(v).not.toBe('');
        }
      }),
      { numRuns: 100 }
    );
  });

  test('result contains no empty strings, nulls, or undefineds (number input)', () => {
    fc.assert(
      fc.property(rawNumberValuesArb, (values) => {
        const result = extractDistinctValues(values);
        for (const v of result) {
          expect(v).not.toBeNull();
          expect(v).not.toBeUndefined();
          expect(v).not.toBe('');
        }
      }),
      { numRuns: 100 }
    );
  });

  test('result is sorted ascending for string arrays', () => {
    fc.assert(
      fc.property(rawStringValuesArb, (values) => {
        const result = extractDistinctValues(values);
        for (let i = 1; i < result.length; i++) {
          expect(String(result[i - 1]) <= String(result[i])).toBe(true);
        }
      }),
      { numRuns: 100 }
    );
  });

  test('result is sorted numerically ascending for numeric arrays', () => {
    fc.assert(
      fc.property(rawNumberValuesArb, (values) => {
        const nonEmpty = values.filter((v) => v !== null && v !== undefined && v !== '');
        fc.pre(nonEmpty.length === 0 || nonEmpty.every((v) => typeof v === 'number'));
        const result = extractDistinctValues(values);
        for (let i = 1; i < result.length; i++) {
          expect(result[i - 1]).toBeLessThanOrEqual(result[i]);
        }
      }),
      { numRuns: 100 }
    );
  });

  test('every non-empty input value appears in the result', () => {
    fc.assert(
      fc.property(rawStringValuesArb, (values) => {
        const result = extractDistinctValues(values);
        const nonEmpty = values.filter((v) => v !== null && v !== undefined && v !== '');
        for (const v of nonEmpty) {
          expect(result).toContain(v);
        }
      }),
      { numRuns: 100 }
    );
  });

  test('result length equals count of non-empty input values', () => {
    fc.assert(
      fc.property(rawStringValuesArb, (values) => {
        const result = extractDistinctValues(values);
        const nonEmpty = values.filter((v) => v !== null && v !== undefined && v !== '');
        expect(result.length).toBe(nonEmpty.length);
      }),
      { numRuns: 100 }
    );
  });
});
