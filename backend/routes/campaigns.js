const express = require('express');
const router = express.Router();
const campaign = require('../models/campaign');
const adset = require('../models/adset');

router.get('/', (req, res) => {
  try {
    const db = req.app.locals.db;
    const campaigns = campaign.getAll(db);
    res.json({ data: campaigns });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch campaigns' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const db = req.app.locals.db;
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid campaign ID' });
    const c = campaign.getById(db, id);
    if (!c) return res.status(404).json({ error: 'Campaign not found' });
    res.json({ data: c });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch campaign' });
  }
});

router.get('/:id/adsets', (req, res) => {
  try {
    const db = req.app.locals.db;
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid campaign ID' });
    const c = campaign.getById(db, id);
    if (!c) return res.status(404).json({ error: 'Campaign not found' });
    const adSets = adset.getByCampaignId(db, id);
    res.json({ data: adSets, campaign: c });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch ad sets' });
  }
});

router.post('/', (req, res) => {
  try {
    const db = req.app.locals.db;
    const { name, status, objective, budget } = req.body;
    if (!name || !objective) return res.status(400).json({ error: 'name and objective are required' });
    const validStatuses = ['active', 'paused', 'completed'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: 'status must be active, paused, or completed' });
    }
    const c = campaign.create(db, { name, status: status || 'active', objective, budget: budget || 0 });
    res.status(201).json({ data: c });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create campaign' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const db = req.app.locals.db;
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid campaign ID' });
    const existing = campaign.getById(db, id);
    if (!existing) return res.status(404).json({ error: 'Campaign not found' });
    const updated = campaign.update(db, id, req.body);
    res.json({ data: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update campaign' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const db = req.app.locals.db;
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid campaign ID' });
    const existing = campaign.getById(db, id);
    if (!existing) return res.status(404).json({ error: 'Campaign not found' });
    campaign.remove(db, id);
    res.json({ data: { message: 'Campaign deleted' } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete campaign' });
  }
});

module.exports = router;
