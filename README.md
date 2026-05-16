# Blackcoffer Insights Dashboard

A full-stack data visualization dashboard built for the Blackcoffer visualization assignment. It takes the provided JSON dataset (~1,000 insight records covering energy, markets, and policy topics), loads it into MongoDB, and serves it through a Node/Express API. The React frontend lets you explore the data through 15+ interactive charts that all respond to sidebar filters in real time.

---

## What it does

When you open the dashboard you get:

- **4 KPI cards** at the top — total matching records, average intensity, likelihood, and relevance
- **15+ charts** organized into four sections:
  - *Core metrics* — grouped bar chart comparing intensity/likelihood/relevance across sectors, horizontal intensity bars
  - *Strategy & classification* — PESTLE donut, SWOT donut, impact distribution, top news sources
  - *Time & topics* — year timeline, likelihood radar by region, D3 force bubble chart for topics, relevance bars
  - *Geography* — interactive world choropleth map, top countries bar chart, cities mentioned
  - *Relationships* — likelihood vs relevance scatter plot, sample records table
- **Sidebar filters** — end year, start year, topic, sector, region, PESTLE, source, SWOT, country, city, impact
- Every chart and the record count update the moment you change a filter

---

## Tech stack

| Layer | Technology |
|-------|-----------|
| Database | MongoDB (Atlas or local) |
| Backend | Node.js, Express, Mongoose |
| Frontend | React 18, Vite |
| Charts | Chart.js, D3 (bubble chart), react-simple-maps (world map) |
| Testing | Jest + fast-check (server), Vitest + Testing Library (client) |

---

## A note on SWOT and city

The original `jsondata.json` doesn't include `swot` or `city` fields. Rather than leaving those charts empty, both are derived at seed time from the data that's already there:

- **SWOT** is calculated from each record's intensity, likelihood, relevance, and impact scores using a simple rule set (high relevance + likelihood → Strength, very low totals → Weakness, etc.)
- **City** is extracted by scanning each record's title and insight text for known city names

This means the SWOT and city charts are fully data-driven — nothing is hardcoded.

---

## Project structure

```
BlackCoffier/
├── jsondata.json              # source dataset (1,000 records)
├── package.json               # root scripts (dev, seed, test)
├── server/
│   ├── index.js               # Express app entry point
│   ├── seed.js                # seeds MongoDB from jsondata.json
│   ├── models/Insight.js      # Mongoose schema
│   ├── controllers/           # route handlers + aggregation pipelines
│   ├── routes/                # Express router
│   └── utils/
│       ├── enrichRecords.js   # derives SWOT + city at seed time
│       └── queryParams.js     # normalizes filter query params
└── client/
    └── src/
        ├── App.jsx            # main dashboard layout
        ├── api/               # axios calls to the backend
        ├── components/
        │   ├── charts/        # 15 chart components
        │   ├── filters/       # sidebar filter panel
        │   ├── layout/        # navbar + sidebar shell
        │   └── ui/            # stat cards, chart cards, badges
        ├── context/           # DashboardContext (shared state)
        ├── hooks/             # useFilters, useInsights
        └── utils/             # data helpers, chart configs
```

---

## Getting started

### Prerequisites

- Node.js 18 or higher
- A MongoDB connection string (Atlas free tier works fine)

### 1. Clone and install

```bash
git clone https://github.com/Kapilsharma72/BlackCoffier.git
cd BlackCoffier
npm run install:all
```

### 2. Configure the server

```bash
copy server\.env.example server\.env
```

Open `server/.env` and fill in your values:

```
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>/<dbname>
PORT=5001
```

### 3. Seed the database

```bash
npm run seed
```

This drops any existing `insights` collection and inserts all 1,000 records with the derived SWOT and city fields. You only need to run this once (or again if you change the enrichment logic).

### 4. Start the app

Open two terminals:

```bash
# Terminal 1 — API server
npm run dev:server

# Terminal 2 — React frontend
npm run dev:client
```

Then open **http://localhost:5173** in your browser.

### 5. Try it out

- Change the **Sector** dropdown to `Energy` — all charts narrow to energy records
- Add a **Region** filter on top of that — charts narrow further
- Click **Clear All Filters** to reset everything
- Hover over the world map to see per-country intensity values
- Hover over bubbles in the topic chart to see frequency and avg intensity

---

## API endpoints

| Method | Path | What it returns |
|--------|------|-----------------|
| GET | `/api/insights` | All insight records matching active filters |
| GET | `/api/insights/filters` | Distinct sorted values for every dropdown |
| GET | `/api/insights/stats` | Pre-aggregated data for all charts |
| GET | `/api/insights/country-intensity` | Per-country avg intensity for the world map |

All endpoints accept the same query parameters: `endYear`, `startYear`, `topic`, `sector`, `region`, `pestle`, `source`, `swot`, `country`, `city`, `impact`.

---

## Running tests

```bash
npm test
```

Runs both the server suite (Jest + property-based tests with fast-check) and the client suite (Vitest + Testing Library). All 104 tests should pass.

---

## Screenshots

### Dashboard overview — stat cards and core metrics
![Stat cards and KPI overview](Screenshots/Screenshot%202026-05-16%20164153.png)

### Intensity, likelihood & relevance by sector
![Core metrics grouped bar chart](Screenshots/Screenshot%202026-05-16%20164207.png)

### Strategy & classification — PESTLE and SWOT
![PESTLE donut and SWOT donut charts](Screenshots/Screenshot%202026-05-16%20164220.png)

### Impact distribution and top news sources
![Impact distribution and top sources bar charts](Screenshots/Screenshot%202026-05-16%20164227.png)

### Time & topics — year timeline and likelihood radar
![Year trend line chart and likelihood radar](Screenshots/Screenshot%202026-05-16%20164236.png)

### Topic landscape — D3 force bubble chart
![Topic frequency bubble chart](Screenshots/Screenshot%202026-05-16%20164244.png)

### Geography — interactive world intensity map
![World choropleth map with intensity gradient](Screenshots/Screenshot%202026-05-16%20164257.png)

### Relationships — scatter plot and sample records
![Likelihood vs relevance scatter plot and data table](Screenshots/Screenshot%202026-05-16%20164306.png)

---

## Visualizations covered

| Required dimension | Where it appears |
|--------------------|-----------------|
| Intensity | Sector bar chart, grouped metrics chart, world map, top countries, stat card |
| Likelihood | Grouped metrics chart, radar by region, scatter plot, stat card |
| Relevance | Grouped metrics chart, topic relevance bars, stat card |
| Year | Timeline chart |
| Country | World map, top countries bar chart, filter |
| Topics | D3 bubble chart, relevance bars, filter |
| Region | Radar chart, scatter plot grouping, filter |
| City | City bar chart (derived), filter |
| PESTLE | Donut chart, filter |
| Source | Top sources bar chart, filter |
| SWOT | Donut chart (derived), filter |
| Impact | Distribution bar chart, filter |
