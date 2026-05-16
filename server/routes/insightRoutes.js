'use strict';

const express = require('express');
const { getInsights, getFilters, getStats, getCountryIntensity } = require('../controllers/insightController');

const router = express.Router();

router.get('/insights/filters', getFilters);
router.get('/insights/stats', getStats);
router.get('/insights/country-intensity', getCountryIntensity);
router.get('/insights', getInsights);

module.exports = router;
