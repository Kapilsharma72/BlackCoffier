const mongoose = require('mongoose');

const insightSchema = new mongoose.Schema(
  {
    end_year:   { type: mongoose.Schema.Types.Mixed },
    start_year: { type: mongoose.Schema.Types.Mixed },
    intensity:  { type: Number },
    likelihood: { type: Number },
    relevance:  { type: Number },
    sector:     { type: String },
    topic:      { type: String },
    region:     { type: String },
    country:    { type: String },
    city:       { type: String },
    swot:       { type: String },
    impact:     { type: Number },
    pestle:     { type: String },
    source:     { type: String },
    title:      { type: String },
    insight:    { type: String },
    url:        { type: String },
    published:  { type: String },
    added:      { type: String },
  },
  { toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

insightSchema.virtual('year').get(function () {
  const endYear = this.end_year;
  if (endYear !== null && endYear !== undefined && endYear !== '') return endYear;
  const startYear = this.start_year;
  if (startYear !== null && startYear !== undefined && startYear !== '') return startYear;
  return null;
});

const Insight = mongoose.model('Insight', insightSchema);

module.exports = Insight;
