'use strict';

const Insight = require('../models/Insight');
const { normalizeQuery } = require('../utils/queryParams');

function buildFilter(rawQuery) {
  const query = normalizeQuery(rawQuery);
  const filter = {};

  const stringFields = [
    { param: 'sector', field: 'sector' },
    { param: 'topic', field: 'topic' },
    { param: 'region', field: 'region' },
    { param: 'country', field: 'country' },
    { param: 'pestle', field: 'pestle' },
    { param: 'source', field: 'source' },
    { param: 'city', field: 'city' },
    { param: 'swot', field: 'swot' },
  ];

  for (const { param, field } of stringFields) {
    const value = query[param];
    if (value !== undefined && value !== '') {
      filter[field] = { $regex: value, $options: 'i' };
    }
  }

  if (query.endYear !== undefined && query.endYear !== '') filter.end_year = Number(query.endYear);
  if (query.startYear !== undefined && query.startYear !== '') filter.start_year = Number(query.startYear);
  if (query.impact !== undefined && query.impact !== '') filter.impact = Number(query.impact);

  return filter;
}

function matchStageFromQuery(rawQuery) {
  const filter = buildFilter(rawQuery);
  return Object.keys(filter).length ? [{ $match: filter }] : [];
}

const getInsights = async (req, res) => {
  try {
    const filter = buildFilter(req.query);
    const insights = await Insight.find(filter).lean();
    res.json(insights);
  } catch (err) {
    console.error('getInsights error:', err);
    res.status(500).json({ error: 'Failed to retrieve insights' });
  }
};

function extractDistinctValues(values) {
  const filtered = values.filter((v) => v !== null && v !== undefined && v !== '');
  const allNumeric = filtered.length > 0 && filtered.every((v) => typeof v === 'number');
  if (allNumeric) return filtered.sort((a, b) => a - b);
  return filtered.sort();
}

const getFilters = async (req, res) => {
  try {
    const [
      sectors, topics, regions, countries, pestles, sources,
      years, startYears, cities, swots, impacts,
    ] = await Promise.all([
      Insight.distinct('sector'),
      Insight.distinct('topic'),
      Insight.distinct('region'),
      Insight.distinct('country'),
      Insight.distinct('pestle'),
      Insight.distinct('source'),
      Insight.distinct('end_year'),
      Insight.distinct('start_year'),
      Insight.distinct('city'),
      Insight.distinct('swot'),
      Insight.distinct('impact'),
    ]);

    const yearFilter = (y) => typeof y === 'number' && y >= 2000 && y <= 2035;

    res.json({
      sectors: extractDistinctValues(sectors),
      topics: extractDistinctValues(topics),
      regions: extractDistinctValues(regions),
      countries: extractDistinctValues(countries),
      pestles: extractDistinctValues(pestles),
      sources: extractDistinctValues(sources),
      years: extractDistinctValues(years).filter(yearFilter),
      startYears: extractDistinctValues(startYears).filter(yearFilter),
      cities: extractDistinctValues(cities),
      swots: extractDistinctValues(swots),
      impacts: extractDistinctValues(impacts).filter((n) => typeof n === 'number'),
    });
  } catch (err) {
    console.error('getFilters error:', err);
    res.status(500).json({ error: 'Failed to retrieve filter options' });
  }
};

function buildAvgByGroupPipeline(groupField, avgField, labelField, outputField, preMatch = []) {
  return [
    ...preMatch,
    {
      $group: {
        _id: '$' + groupField,
        _avg: { $avg: '$' + avgField },
      },
    },
    {
      $project: {
        _id: 0,
        [labelField]: '$_id',
        [outputField]: {
          $divide: [
            { $floor: { $add: [{ $multiply: ['$_avg', 100] }, 0.5] } },
            100,
          ],
        },
      },
    },
  ];
}

function buildCountByGroupPipeline(groupField, labelField, preMatch = [], sortStage = null, limitN = null) {
  const matchStages = preMatch == null
    ? []
    : Array.isArray(preMatch)
      ? preMatch
      : [{ $match: preMatch }];
  const pipeline = [...matchStages];
  pipeline.push({ $group: { _id: '$' + groupField, count: { $sum: 1 } } });
  pipeline.push({ $project: { _id: 0, [labelField]: '$_id', count: 1 } });
  if (sortStage) pipeline.push({ $sort: sortStage });
  if (limitN !== null) pipeline.push({ $limit: limitN });
  return pipeline;
}

const getStats = async (req, res) => {
  try {
    const preMatch = matchStageFromQuery(req.query);

    const [
      avgIntensityBySector,
      avgLikelihoodByRegion,
      avgRelevanceByTopic,
      countByPestle,
      countByYear,
      intensityByCountry,
      topicFrequency,
      countByCity,
      countBySwot,
      countByImpact,
      countBySource,
    ] = await Promise.all([
      Insight.aggregate(buildAvgByGroupPipeline('sector', 'intensity', 'sector', 'avgIntensity', preMatch)),
      Insight.aggregate(buildAvgByGroupPipeline('region', 'likelihood', 'region', 'avgLikelihood', preMatch)),
      Insight.aggregate(buildAvgByGroupPipeline('topic', 'relevance', 'topic', 'avgRelevance', preMatch)),
      Insight.aggregate([
        ...preMatch,
        { $group: { _id: { $toLower: '$pestle' }, count: { $sum: 1 } } },
        { $project: { _id: 0, pestle: '$_id', count: 1 } },
        { $sort: { count: -1 } },
      ]),
      Insight.aggregate(
        buildCountByGroupPipeline(
          'end_year', 'year',
          [...preMatch, { $match: { end_year: { $gte: 2000, $lte: 2035 } } }],
          { year: 1 }
        )
      ),
      Insight.aggregate([
        ...buildAvgByGroupPipeline('country', 'intensity', 'country', 'avgIntensity', [
          ...preMatch,
          { $match: { country: { $nin: ['', null] } } },
        ]),
        { $sort: { avgIntensity: -1 } },
        { $limit: 10 },
      ]),
      Insight.aggregate(buildCountByGroupPipeline('topic', 'topic', preMatch, { count: -1 })),
      Insight.aggregate(
        buildCountByGroupPipeline(
          'city', 'city',
          [...preMatch, { $match: { city: { $nin: ['', null] } } }],
          { count: -1 }, 12
        )
      ),
      Insight.aggregate([
        ...preMatch,
        { $match: { swot: { $nin: ['', null] } } },
        { $group: { _id: '$swot', count: { $sum: 1 } } },
        { $project: { _id: 0, swot: '$_id', count: 1 } },
        { $sort: { count: -1 } },
      ]),
      Insight.aggregate([
        ...preMatch,
        { $match: { impact: { $ne: null, $gt: 0 } } },
        { $group: { _id: '$impact', count: { $sum: 1 } } },
        { $project: { _id: 0, impact: '$_id', count: 1 } },
        { $sort: { impact: 1 } },
      ]),
      Insight.aggregate([
        ...preMatch,
        { $match: { source: { $nin: ['', null] } } },
        { $group: { _id: '$source', count: { $sum: 1 } } },
        { $project: { _id: 0, source: '$_id', count: 1 } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
    ]);

    res.json({
      avgIntensityBySector, avgLikelihoodByRegion, avgRelevanceByTopic,
      countByPestle, countByYear, intensityByCountry, topicFrequency,
      countByCity, countBySwot, countByImpact, countBySource,
    });
  } catch (err) {
    console.error('getStats error:', err);
    res.status(500).json({ error: 'Failed to retrieve stats' });
  }
};

const getCountryIntensity = async (req, res) => {
  try {
    const preMatch = matchStageFromQuery(req.query);
    const results = await Insight.aggregate([
      ...preMatch,
      { $match: { country: { $nin: ['', null] } } },
      { $group: { _id: '$country', _avg: { $avg: '$intensity' } } },
      {
        $project: {
          _id: 0,
          country: '$_id',
          avgIntensity: {
            $divide: [
              { $floor: { $add: [{ $multiply: ['$_avg', 100] }, 0.5] } },
              100,
            ],
          },
        },
      },
    ]);
    res.json(results);
  } catch (err) {
    console.error('getCountryIntensity error:', err);
    res.status(500).json({ error: 'Failed to retrieve country intensity' });
  }
};

module.exports = {
  getInsights,
  getFilters,
  getStats,
  getCountryIntensity,
  buildFilter,
  extractDistinctValues,
  buildAvgByGroupPipeline,
  buildCountByGroupPipeline,
  matchStageFromQuery,
};
