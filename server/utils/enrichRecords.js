'use strict';

const CITY_NAMES = [
  'New York', 'Los Angeles', 'San Francisco', 'Washington',
  'Houston', 'Chicago', 'Mexico City', 'São Paulo', 'Sao Paulo',
  'Buenos Aires', 'Riyadh', 'Tehran', 'Baghdad', 'Dubai', 'Abu Dhabi',
  'Moscow', 'Beijing', 'Shanghai', 'Tokyo', 'Seoul', 'Mumbai', 'Delhi',
  'Singapore', 'Jakarta', 'London', 'Paris', 'Berlin', 'Madrid', 'Rome',
  'Amsterdam', 'Brussels', 'Vienna', 'Warsaw', 'Kiev', 'Kyiv',
  'Cairo', 'Lagos', 'Nairobi', 'Johannesburg', 'Cape Town',
  'Sydney', 'Melbourne', 'Toronto', 'Vancouver', 'Montreal',
  'Caracas', 'Bogota', 'Lima', 'Santiago',
].sort((a, b) => b.length - a.length);

function extractCity(record) {
  const text = `${record.title || ''} ${record.insight || ''}`;
  for (const city of CITY_NAMES) {
    if (text.includes(city)) return city;
  }
  return '';
}

function deriveSwot(record) {
  const intensity = Number(record.intensity) || 0;
  const likelihood = Number(record.likelihood) || 0;
  const relevance = Number(record.relevance) || 0;
  const impact = Number(record.impact) || 0;
  const total = intensity + likelihood + relevance;

  if (impact >= 3 || (intensity >= 20 && likelihood >= 4)) return 'Threat';
  if (relevance >= 5 && likelihood >= 3) return 'Strength';
  if (relevance >= 3 && intensity <= 10 && likelihood <= 3) return 'Opportunity';
  if (total <= 8) return 'Weakness';
  if (likelihood >= 4) return 'Threat';
  if (relevance >= 4) return 'Strength';
  return 'Opportunity';
}

function enrichRecord(record) {
  return { ...record, city: extractCity(record), swot: deriveSwot(record) };
}

function enrichRecords(records) {
  return records.map(enrichRecord);
}

module.exports = { enrichRecord, enrichRecords, extractCity, deriveSwot, CITY_NAMES };
