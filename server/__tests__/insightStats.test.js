'use strict';

const fc = require('fast-check');
const {
  buildAvgByGroupPipeline,
  buildCountByGroupPipeline,
} = require('../controllers/insightController');

function simulateAvgByGroup(docs, groupField, avgField, labelField, outputField) {
  const groups = {};
  for (const doc of docs) {
    const key = doc[groupField];
    if (!Object.prototype.hasOwnProperty.call(groups, key)) groups[key] = [];
    groups[key].push(doc[avgField]);
  }
  return Object.entries(groups).map(([key, values]) => {
    const sum = values.reduce((acc, v) => acc + (typeof v === 'number' ? v : 0), 0);
    const mean = values.length > 0 ? sum / values.length : 0;
    return { [labelField]: key, [outputField]: Math.round(mean * 100) / 100 };
  });
}

function referenceMean(values) {
  if (values.length === 0) return 0;
  return Math.round((values.reduce((acc, v) => acc + v, 0) / values.length) * 100) / 100;
}

const sectorArb = fc.constantFrom('Energy', 'Environment', 'Government', 'Aerospace & Defence', 'Manufacturing', 'Financial services', 'Healthcare', 'Retail', 'Information Technology', 'Transport');
const regionArb = fc.constantFrom('Northern America', 'Central America', 'Southern Asia', 'Eastern Europe', 'Western Europe', 'Sub-Saharan Africa', 'Eastern Asia', 'South-Eastern Asia', 'Middle East', 'Oceania');
const topicArb = fc.constantFrom('oil', 'gas', 'gdp', 'war', 'climate change', 'economy', 'energy', 'food', 'water', 'health');

const insightDocArb = fc.record({
  sector:    sectorArb,
  region:    regionArb,
  topic:     topicArb,
  intensity:  fc.integer({ min: 0, max: 60 }).map(Number),
  likelihood: fc.integer({ min: 1, max: 5 }).map(Number),
  relevance:  fc.integer({ min: 1, max: 5 }).map(Number),
});

const insightArrayArb = fc.array(insightDocArb, { minLength: 1, maxLength: 50 });

describe('buildAvgByGroupPipeline – pipeline shape', () => {
  test('returns an array of exactly 2 stages', () => {
    const pipeline = buildAvgByGroupPipeline('sector', 'intensity', 'sector', 'avgIntensity');
    expect(Array.isArray(pipeline)).toBe(true);
    expect(pipeline).toHaveLength(2);
  });

  test('first stage is $group with correct _id and $avg', () => {
    const pipeline = buildAvgByGroupPipeline('sector', 'intensity', 'sector', 'avgIntensity');
    expect(pipeline[0].$group._id).toBe('$sector');
    expect(pipeline[0].$group._avg).toEqual({ $avg: '$intensity' });
  });

  test('second stage is $project that renames _id to labelField', () => {
    const pipeline = buildAvgByGroupPipeline('sector', 'intensity', 'sector', 'avgIntensity');
    expect(pipeline[1].$project._id).toBe(0);
    expect(pipeline[1].$project.sector).toBe('$_id');
    expect(pipeline[1].$project.avgIntensity).toHaveProperty('$divide');
  });

  test('avgLikelihoodByRegion pipeline uses correct field references', () => {
    const pipeline = buildAvgByGroupPipeline('region', 'likelihood', 'region', 'avgLikelihood');
    expect(pipeline[0].$group._id).toBe('$region');
    expect(pipeline[0].$group._avg.$avg).toBe('$likelihood');
    expect(pipeline[1].$project.region).toBe('$_id');
  });

  test('avgRelevanceByTopic pipeline uses correct field references', () => {
    const pipeline = buildAvgByGroupPipeline('topic', 'relevance', 'topic', 'avgRelevance');
    expect(pipeline[0].$group._id).toBe('$topic');
    expect(pipeline[0].$group._avg.$avg).toBe('$relevance');
    expect(pipeline[1].$project.topic).toBe('$_id');
  });

  test('project stage rounds averages to two decimal places', () => {
    const fields = [
      ['sector', 'intensity', 'sector', 'avgIntensity'],
      ['region', 'likelihood', 'region', 'avgLikelihood'],
      ['topic', 'relevance', 'topic', 'avgRelevance'],
    ];
    for (const [groupField, avgField, labelField, outputField] of fields) {
      const pipeline = buildAvgByGroupPipeline(groupField, avgField, labelField, outputField);
      expect(pipeline[1].$project[outputField].$divide[1]).toBe(100);
    }
  });
});

describe('buildCountByGroupPipeline – pipeline shape', () => {
  test('returns pipeline with $group and $project when no optional stages', () => {
    const pipeline = buildCountByGroupPipeline('pestle', 'pestle');
    expect(pipeline).toHaveLength(2);
    expect(pipeline[0]).toHaveProperty('$group');
    expect(pipeline[1]).toHaveProperty('$project');
  });

  test('prepends $match stage when matchStage is provided', () => {
    const match = { end_year: { $nin: ['', null] } };
    const pipeline = buildCountByGroupPipeline('end_year', 'year', match);
    expect(pipeline[0]).toHaveProperty('$match');
  });

  test('appends $sort stage when sortStage is provided', () => {
    const pipeline = buildCountByGroupPipeline('topic', 'topic', null, { count: -1 });
    expect(pipeline[pipeline.length - 1]).toHaveProperty('$sort');
  });

  test('appends $limit stage when limitN is provided', () => {
    const pipeline = buildCountByGroupPipeline('country', 'country', null, { count: -1 }, 10);
    expect(pipeline[pipeline.length - 1].$limit).toBe(10);
  });

  test('$group stage uses $sum: 1 for counting', () => {
    const pipeline = buildCountByGroupPipeline('pestle', 'pestle');
    expect(pipeline.find((s) => s.$group).$group.count).toEqual({ $sum: 1 });
  });

  test('$project stage suppresses _id and exposes labelField and count', () => {
    const pipeline = buildCountByGroupPipeline('pestle', 'pestle');
    const proj = pipeline.find((s) => s.$project).$project;
    expect(proj._id).toBe(0);
    expect(proj.pestle).toBe('$_id');
    expect(proj.count).toBe(1);
  });
});

describe('simulateAvgByGroup – unit examples', () => {
  test('computes correct mean for a single group', () => {
    const docs = [{ sector: 'Energy', intensity: 4 }, { sector: 'Energy', intensity: 6 }];
    const result = simulateAvgByGroup(docs, 'sector', 'intensity', 'sector', 'avgIntensity');
    expect(result[0].avgIntensity).toBe(5);
  });

  test('computes correct mean for multiple groups', () => {
    const docs = [
      { sector: 'Energy', intensity: 4 }, { sector: 'Energy', intensity: 6 },
      { sector: 'Government', intensity: 3 }, { sector: 'Government', intensity: 7 },
    ];
    const result = simulateAvgByGroup(docs, 'sector', 'intensity', 'sector', 'avgIntensity');
    expect(result.find((r) => r.sector === 'Energy').avgIntensity).toBe(5);
    expect(result.find((r) => r.sector === 'Government').avgIntensity).toBe(5);
  });

  test('rounds 1/3 to 0.33', () => {
    const docs = [{ region: 'Asia', likelihood: 0 }, { region: 'Asia', likelihood: 0 }, { region: 'Asia', likelihood: 1 }];
    expect(simulateAvgByGroup(docs, 'region', 'likelihood', 'region', 'avgLikelihood')[0].avgLikelihood).toBe(0.33);
  });

  test('rounds 2/3 to 0.67', () => {
    const docs = [{ region: 'Asia', likelihood: 0 }, { region: 'Asia', likelihood: 1 }, { region: 'Asia', likelihood: 1 }];
    expect(simulateAvgByGroup(docs, 'region', 'likelihood', 'region', 'avgLikelihood')[0].avgLikelihood).toBe(0.67);
  });
});

describe('Stats aggregation – property tests', () => {
  test('avgIntensityBySector: each value equals arithmetic mean of intensity, rounded to 2dp', () => {
    fc.assert(
      fc.property(insightArrayArb, (docs) => {
        const results = simulateAvgByGroup(docs, 'sector', 'intensity', 'sector', 'avgIntensity');
        for (const entry of results) {
          const expected = referenceMean(docs.filter((d) => d.sector === entry.sector).map((d) => d.intensity));
          expect(entry.avgIntensity).toBe(expected);
        }
      }),
      { numRuns: 100 }
    );
  });

  test('avgLikelihoodByRegion: each value equals arithmetic mean of likelihood, rounded to 2dp', () => {
    fc.assert(
      fc.property(insightArrayArb, (docs) => {
        const results = simulateAvgByGroup(docs, 'region', 'likelihood', 'region', 'avgLikelihood');
        for (const entry of results) {
          const expected = referenceMean(docs.filter((d) => d.region === entry.region).map((d) => d.likelihood));
          expect(entry.avgLikelihood).toBe(expected);
        }
      }),
      { numRuns: 100 }
    );
  });

  test('avgRelevanceByTopic: each value equals arithmetic mean of relevance, rounded to 2dp', () => {
    fc.assert(
      fc.property(insightArrayArb, (docs) => {
        const results = simulateAvgByGroup(docs, 'topic', 'relevance', 'topic', 'avgRelevance');
        for (const entry of results) {
          const expected = referenceMean(docs.filter((d) => d.topic === entry.topic).map((d) => d.relevance));
          expect(entry.avgRelevance).toBe(expected);
        }
      }),
      { numRuns: 100 }
    );
  });

  test('all averaged values are rounded to at most 2 decimal places', () => {
    fc.assert(
      fc.property(insightArrayArb, (docs) => {
        const configs = [
          ['sector', 'intensity', 'sector', 'avgIntensity'],
          ['region', 'likelihood', 'region', 'avgLikelihood'],
          ['topic', 'relevance', 'topic', 'avgRelevance'],
        ];
        for (const [gf, af, lf, of_] of configs) {
          for (const entry of simulateAvgByGroup(docs, gf, af, lf, of_)) {
            expect(entry[of_]).toBe(Math.round(entry[of_] * 100) / 100);
          }
        }
      }),
      { numRuns: 100 }
    );
  });

  test('buildAvgByGroupPipeline always produces a 2-stage pipeline with correct structure', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('sector', 'region', 'topic', 'country', 'pestle'),
        fc.constantFrom('intensity', 'likelihood', 'relevance'),
        fc.string({ minLength: 1, maxLength: 20 }),
        fc.string({ minLength: 1, maxLength: 20 }),
        (groupField, avgField, labelField, outputField) => {
          const pipeline = buildAvgByGroupPipeline(groupField, avgField, labelField, outputField);
          expect(pipeline).toHaveLength(2);
          expect(pipeline[0].$group._id).toBe('$' + groupField);
          expect(pipeline[0].$group._avg).toEqual({ $avg: '$' + avgField });
          expect(pipeline[1].$project._id).toBe(0);
          expect(pipeline[1].$project[labelField]).toBe('$_id');
          expect(pipeline[1].$project[outputField]).toHaveProperty('$divide');
        }
      ),
      { numRuns: 100 }
    );
  });
});
