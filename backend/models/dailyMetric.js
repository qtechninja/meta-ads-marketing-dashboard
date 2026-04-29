function getTrends(db, from, to) {
  return db.prepare(`
    SELECT
      date,
      ROUND(SUM(spend), 2) as spend,
      SUM(conversions) as conversions,
      SUM(impressions) as impressions,
      SUM(clicks) as clicks
    FROM daily_metrics
    WHERE date >= ? AND date <= ?
    GROUP BY date
    ORDER BY date ASC
  `).all(from, to);
}

function getSummary(db, from, to) {
  return db.prepare(`
    SELECT
      ROUND(SUM(spend), 2) as totalSpend,
      SUM(impressions) as totalImpressions,
      SUM(clicks) as totalClicks,
      SUM(conversions) as totalConversions,
      ROUND(100.0 * SUM(clicks) / NULLIF(SUM(impressions), 0), 2) as ctr,
      ROUND(SUM(spend) / NULLIF(SUM(clicks), 0), 2) as cpc,
      ROUND(AVG(roas), 2) as roas
    FROM daily_metrics
    WHERE date >= ? AND date <= ?
  `).get(from, to);
}

function getByCampaign(db, campaignId, from, to) {
  return db.prepare(`
    SELECT date, spend, impressions, clicks, conversions, roas
    FROM daily_metrics
    WHERE campaign_id = ? AND date >= ? AND date <= ?
    ORDER BY date ASC
  `).all(campaignId, from, to);
}

module.exports = { getTrends, getSummary, getByCampaign };
