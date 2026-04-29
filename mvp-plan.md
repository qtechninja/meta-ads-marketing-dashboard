# MVP Plan: Meta Ads Marketing Dashboard

## Description
A Power BI-style marketing analytics dashboard visualizing Meta Ads campaign performance with KPIs, trend charts, and campaign breakdowns using realistic mock data.

## Tech Stack
- **frontend**: React + Vite + Tailwind CSS
- **backend**: Node.js + Express
- **database**: SQLite (better-sqlite3)
- **testing**: Playwright

## Features
1. KPI summary cards — Spend, Impressions, Clicks, CTR, CPC, and ROAS at a glance
2. Performance trend chart — daily spend vs. conversions over a 30-day period
3. Campaign breakdown table — sortable rows with per-campaign metrics and status badges
4. Ad Set drilldown — click a campaign to see its ad sets and their individual performance
5. Date range filter — filter all metrics and charts by custom date window

## Pages
- Dashboard
- Campaigns
- Ad Sets

## API Endpoints
- GET /api/metrics/summary
- GET /api/metrics/trends?from=&to=
- GET /api/campaigns
- GET /api/campaigns/:id/adsets

## Data Models
### Campaign
Fields: id, name, status, objective, budget, spend, impressions, clicks, conversions, createdAt

### AdSet
Fields: id, campaignId, name, targeting, spend, impressions, clicks, ctr, cpc, createdAt

### DailyMetric
Fields: id, campaignId, date, spend, impressions, clicks, conversions, roas
