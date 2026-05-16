'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const fs = require('fs');
const mongoose = require('mongoose');
const Insight = require('./models/Insight');
const { enrichRecords } = require('./utils/enrichRecords');

const DATA_PATH = path.join(__dirname, '..', 'jsondata.json');
const MONGO_URI = process.env.MONGO_URI;

async function seed() {
  if (!MONGO_URI) {
    console.error('Error: MONGO_URI environment variable is not set.');
    process.exit(1);
  }

  let records;
  try {
    const raw = fs.readFileSync(DATA_PATH, 'utf8');
    records = JSON.parse(raw);
  } catch (err) {
    console.error(`Error: Could not read or parse ${DATA_PATH}: ${err.message}`);
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error(`Error: Failed to connect to MongoDB: ${err.message}`);
    process.exit(1);
  }

  try {
    await Insight.collection.drop().catch((err) => {
      if (err.code !== 26) throw err;
    });
    console.log('Dropped existing insights collection.');

    const enriched = enrichRecords(records);
    const result = await Insight.insertMany(enriched, { ordered: false });
    console.log(`Inserted ${result.length} records.`);

    await mongoose.disconnect();
    console.log('Seed complete.');
    process.exit(0);
  } catch (err) {
    console.error(`Error during seeding: ${err.message}`);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
}

seed();
