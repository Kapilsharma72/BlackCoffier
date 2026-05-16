import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { mean, groupBy, formatNumber } from '../dataHelpers';

describe('mean() — unit tests', () => {
  it('returns 0 for an empty array', () => { expect(mean([])).toBe(0); });
  it('returns 0 for null/undefined input', () => { expect(mean(null)).toBe(0); expect(mean(undefined)).toBe(0); });
  it('returns the single element for a one-element array', () => { expect(mean([7])).toBe(7); });
  it('returns the correct mean for a known array', () => { expect(mean([1, 2, 3, 4, 5])).toBe(3); });
  it('ignores non-numeric values', () => { expect(mean([2, 'hello', NaN, 4])).toBe(3); });
  it('returns 0 when all values are non-numeric', () => { expect(mean(['a', 'b', NaN])).toBe(0); });
  it('handles negative numbers correctly', () => { expect(mean([-3, -1, 0, 1, 3])).toBe(0); });
  it('handles floating-point numbers', () => { expect(mean([0.1, 0.2, 0.3])).toBeCloseTo(0.2, 10); });
});

describe('mean() — property tests', () => {
  it('returns arithmetic mean for any non-empty array of finite numbers', () => {
    fc.assert(
      fc.property(
        fc.array(fc.float({ noNaN: true, noDefaultInfinity: true }), { minLength: 1 }),
        (nums) => {
          const expected = nums.reduce((acc, v) => acc + v, 0) / nums.length;
          const result = mean(nums);
          const tolerance = Math.abs(expected) * 1e-6 + 1e-10;
          return Math.abs(result - expected) <= tolerance;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('returns 0 for an empty array', () => {
    fc.assert(fc.property(fc.constant([]), (arr) => mean(arr) === 0), { numRuns: 100 });
  });
});

describe('groupBy() — unit tests', () => {
  it('returns an empty object for an empty array', () => { expect(groupBy([], 'type')).toEqual({}); });
  it('returns an empty object for null/undefined input', () => { expect(groupBy(null, 'type')).toEqual({}); expect(groupBy(undefined, 'type')).toEqual({}); });
  it('groups objects by the specified key', () => {
    const data = [{ type: 'a', val: 1 }, { type: 'b', val: 2 }, { type: 'a', val: 3 }];
    const result = groupBy(data, 'type');
    expect(result['a']).toHaveLength(2);
    expect(result['b']).toHaveLength(1);
  });
  it('places every object in exactly one group', () => {
    const data = [{ region: 'Asia', v: 1 }, { region: 'Europe', v: 2 }, { region: 'Asia', v: 3 }];
    expect(Object.values(groupBy(data, 'region')).flat()).toHaveLength(data.length);
  });
  it('handles a single-element array', () => {
    expect(groupBy([{ cat: 'x', n: 42 }], 'cat')['x']).toEqual([{ cat: 'x', n: 42 }]);
  });
  it('converts key values to strings', () => {
    const result = groupBy([{ year: 2020, v: 1 }, { year: 2021, v: 2 }], 'year');
    expect(result['2020']).toBeDefined();
    expect(result['2021']).toBeDefined();
  });
});

describe('groupBy() — property tests', () => {
  it('every input object appears in exactly one group', () => {
    const objectArb = fc.record({ category: fc.constantFrom('alpha', 'beta', 'gamma', 'delta'), value: fc.integer() });
    fc.assert(
      fc.property(fc.array(objectArb, { minLength: 0, maxLength: 50 }), (arr) => {
        const result = groupBy(arr, 'category');
        const allGrouped = Object.values(result).flat();
        if (allGrouped.length !== arr.length) return false;
        for (const obj of arr) {
          const group = result[String(obj.category)];
          if (!group) return false;
          let occurrences = 0;
          for (const g of Object.values(result)) occurrences += g.filter((item) => item === obj).length;
          if (occurrences !== 1) return false;
        }
        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('group key matches the object field value', () => {
    const objectArb = fc.record({ sector: fc.constantFrom('Energy', 'Finance', 'Health', 'Tech'), score: fc.float({ noNaN: true, noDefaultInfinity: true }) });
    fc.assert(
      fc.property(fc.array(objectArb, { minLength: 1, maxLength: 50 }), (arr) => {
        const result = groupBy(arr, 'sector');
        for (const [key, items] of Object.entries(result)) {
          for (const item of items) {
            if (String(item.sector) !== key) return false;
          }
        }
        return true;
      }),
      { numRuns: 100 }
    );
  });
});

describe('formatNumber() — unit tests', () => {
  it('formats a number to 1 decimal place by default', () => { expect(formatNumber(3.14159)).toBe('3.1'); });
  it('formats a number to the specified decimal places', () => { expect(formatNumber(3.14159, 2)).toBe('3.14'); expect(formatNumber(3.14159, 0)).toBe('3'); });
  it('returns "0" for null input', () => { expect(formatNumber(null)).toBe('0'); });
  it('returns "0" for undefined input', () => { expect(formatNumber(undefined)).toBe('0'); });
  it('returns "0" for NaN input', () => { expect(formatNumber(NaN)).toBe('0'); });
  it('handles zero correctly', () => { expect(formatNumber(0)).toBe('0.0'); });
  it('handles negative numbers', () => { expect(formatNumber(-5.678, 2)).toBe('-5.68'); });
  it('handles integer input', () => { expect(formatNumber(42, 1)).toBe('42.0'); });
  it('handles string-coercible numbers', () => { expect(formatNumber('3.5', 1)).toBe('3.5'); });
});
