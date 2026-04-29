const express = require('express');
const router = express.Router();
const dailyMetric = require('../models/dailyMetric');

function getDateRange(query) {
  const today = new Date('2026-04-29');
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
  return {
    from: query.from || thirtyDaysAgo.toISOString().split('T')[0],
    to: query.to || today.toISOString().split('T')[0],
  };
}

router.get('/summary', (req, res) => {
  try {
    const db = req.app.locals.db;
    const { from, to } = getDateRange(req.query);
    const summary = dailyMetric.getSummary(db, from, to);
    const { count: activeCampaigns } = db.prepare(
      "SELECT COUNT(*) as count FROM campaigns WHERE status = 'active'"
    ).get();
    res.json({ data: { ...summary, activeCampaigns } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

router.get('/trends', (req, res) => {
  try {
    const db = req.app.locals.db;
    const { from, to } = getDateRange(req.query);
    const trends = dailyMetric.getTrends(db, from, to);
    res.json({ data: trends });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch trends' });
  }
});

module.exports = router;
