'use strict';

function normalizeQuery(query) {
  const out = {};
  const fields = ['endYear', 'startYear', 'topic', 'sector', 'region', 'pestle', 'source', 'swot', 'country', 'city', 'impact'];
  for (const key of fields) {
    const v = query[key];
    if (v !== undefined && v !== '') out[key] = v;
  }
  return out;
}

module.exports = { normalizeQuery };
