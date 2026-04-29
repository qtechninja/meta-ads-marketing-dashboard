function getByCampaignId(db, campaignId) {
  return db.prepare(`
    SELECT id, campaign_id as campaignId, name, targeting, spend, impressions, clicks, ctr, cpc, created_at as createdAt
    FROM ad_sets
    WHERE campaign_id = ?
    ORDER BY spend DESC
  `).all(campaignId);
}

function getById(db, id) {
  return db.prepare(`
    SELECT id, campaign_id as campaignId, name, targeting, spend, impressions, clicks, ctr, cpc, created_at as createdAt
    FROM ad_sets WHERE id = ?
  `).get(id);
}

function create(db, { campaignId, name, targeting, spend = 0, impressions = 0, clicks = 0 }) {
  const ctr = impressions > 0 ? Math.round((10000 * clicks) / impressions) / 100 : 0;
  const cpc = clicks > 0 ? Math.round((spend / clicks) * 100) / 100 : 0;
  const result = db.prepare(
    'INSERT INTO ad_sets (campaign_id, name, targeting, spend, impressions, clicks, ctr, cpc) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(campaignId, name, targeting, spend, impressions, clicks, ctr, cpc);
  return getById(db, result.lastInsertRowid);
}

function remove(db, id) {
  return db.prepare('DELETE FROM ad_sets WHERE id = ?').run(id);
}

module.exports = { getByCampaignId, getById, create, remove };
