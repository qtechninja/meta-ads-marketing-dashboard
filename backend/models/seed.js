function makePRNG(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedDatabase(db) {
  const existing = db.prepare('SELECT COUNT(*) as count FROM campaigns').get();
  if (existing.count > 0) return;

  const rng = makePRNG(42);
  const v = (min, max) => min + rng() * (max - min);

  const campaigns = [
    { name: 'Summer Sale 2026', status: 'active', objective: 'CONVERSIONS', budget: 10000 },
    { name: 'Brand Awareness Q2', status: 'active', objective: 'AWARENESS', budget: 5000 },
    { name: 'App Install Drive', status: 'active', objective: 'APP_INSTALLS', budget: 3000 },
    { name: 'Lead Gen – Real Estate', status: 'paused', objective: 'LEAD_GENERATION', budget: 4000 },
    { name: 'Retargeting – Site Visitors', status: 'active', objective: 'CONVERSIONS', budget: 2000 },
    { name: 'Holiday 2025', status: 'completed', objective: 'CONVERSIONS', budget: 15000 },
    { name: 'Blog Traffic Boost', status: 'active', objective: 'TRAFFIC', budget: 1500 },
    { name: 'New Customer Acquisition', status: 'paused', objective: 'CONVERSIONS', budget: 8000 },
  ];

  const insertCampaign = db.prepare(
    'INSERT INTO campaigns (name, status, objective, budget, created_at) VALUES (?, ?, ?, ?, ?)'
  );

  for (const c of campaigns) {
    const createdAt = new Date(Date.now() - 32 * 24 * 60 * 60 * 1000).toISOString();
    insertCampaign.run(c.name, c.status, c.objective, c.budget, createdAt);
  }

  // [campaignId, days, avgSpend, impPerDollar, ctrPct, avgConv, avgRoas]
  const metricsParams = [
    [1, 30, 280, 120, 3.5, 25, 4.2],
    [2, 30, 150, 250, 0.8, 5, 1.5],
    [3, 30, 90, 180, 2.5, 40, 2.8],
    [4, 20, 120, 100, 2.0, 8, 3.5],
    [5, 30, 60, 80, 5.5, 12, 5.8],
    [6, 30, 480, 130, 4.0, 55, 6.2],
    [7, 30, 45, 350, 5.0, 15, 2.1],
    [8, 15, 250, 110, 3.0, 20, 3.9],
  ];

  const insertMetric = db.prepare(
    'INSERT INTO daily_metrics (campaign_id, date, spend, impressions, clicks, conversions, roas) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );

  const baseDate = new Date('2026-04-29');

  for (const [campaignId, days, avgSpend, impPerDollar, ctrPct, avgConv, avgRoas] of metricsParams) {
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(baseDate);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];

      const spend = Math.round(avgSpend * v(0.75, 1.25) * 100) / 100;
      const impressions = Math.round(spend * impPerDollar * v(0.85, 1.15));
      const clicks = Math.round(impressions * (ctrPct / 100) * v(0.8, 1.2));
      const conversions = Math.round(avgConv * v(0.7, 1.3));
      const roas = Math.round(avgRoas * v(0.8, 1.2) * 100) / 100;

      insertMetric.run(campaignId, dateStr, spend, impressions, clicks, conversions, roas);
    }
  }

  // Update campaign totals from daily_metrics
  db.exec(`
    UPDATE campaigns SET
      spend = (SELECT ROUND(COALESCE(SUM(dm.spend), 0), 2) FROM daily_metrics dm WHERE dm.campaign_id = campaigns.id),
      impressions = (SELECT COALESCE(SUM(dm.impressions), 0) FROM daily_metrics dm WHERE dm.campaign_id = campaigns.id),
      clicks = (SELECT COALESCE(SUM(dm.clicks), 0) FROM daily_metrics dm WHERE dm.campaign_id = campaigns.id),
      conversions = (SELECT COALESCE(SUM(dm.conversions), 0) FROM daily_metrics dm WHERE dm.campaign_id = campaigns.id)
  `);

  // Ad sets grouped by campaign
  const adSetsByCampaign = {
    1: [
      ['Women 25–34 · US', 'Women 25–34, United States, Interests: Fashion, Online Shopping'],
      ['Men 25–44 · US', 'Men 25–44, United States, Interests: Lifestyle, Shopping'],
      ['Lookalike 2% · Purchasers', 'Lookalike 2% based on past purchasers, United States'],
    ],
    2: [
      ['Broad 18–45 · US', 'All genders 18–45, United States, Broad targeting'],
      ['Tech Enthusiasts · US+CA', 'All genders 22–40, US + Canada, Interests: Technology, Innovation'],
    ],
    3: [
      ['iOS · 18–34 · US+CA', 'iOS device users, 18–34, United States, Canada'],
      ['Android · 25–44 · US+UK+AU', 'Android users, 25–44, United States, UK, Australia'],
    ],
    4: [
      ['Homeowners 35+ · US', 'Homeowners, 35+, United States, Interests: Real Estate, Property Investment'],
      ['High Income · 30–55 · US', 'Household income top 25%, 30–55, United States'],
    ],
    5: [
      ['Cart Abandoners · 30d', 'Website visitors – cart abandoners, last 30 days, all geos'],
      ['Product Page Viewers · 14d', 'Product page visitors, last 14 days, not purchased'],
    ],
    6: [
      ['Gift Buyers 25–55 · US', 'Gift buyers 25–55, United States, Interests: Holiday Shopping'],
      ['Loyal Customers LLA · US', 'Lookalike 1% based on loyal customers, United States'],
      ['Page Engagers · 60d', 'Instagram and Facebook page engagers, last 60 days'],
    ],
    7: [
      ['Content Readers 18–40 · US', 'All genders 18–40, United States, Interests: Online Content, Blogs'],
    ],
    8: [
      ['Competitor Audience · US', 'Interests: Competitor brand names, 22–45, United States'],
      ['Interest-Based Broad · US', 'Multiple interest targeting, 25–50, United States'],
    ],
  };

  const insertAdSet = db.prepare(
    'INSERT INTO ad_sets (campaign_id, name, targeting, spend, impressions, clicks, ctr, cpc, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );

  for (const [campaignId, adSets] of Object.entries(adSetsByCampaign)) {
    const campaign = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(Number(campaignId));
    if (!campaign) continue;
    const n = adSets.length;

    for (const [name, targeting] of adSets) {
      const share = (1 / n) * v(0.8, 1.2);
      const spend = Math.round(campaign.spend * share * 100) / 100;
      const impressions = Math.round(campaign.impressions * share);
      const clicks = Math.round(campaign.clicks * share);
      const ctr = impressions > 0 ? Math.round((10000 * clicks) / impressions) / 100 : 0;
      const cpc = clicks > 0 ? Math.round((spend / clicks) * 100) / 100 : 0;
      const createdAt = new Date(Date.now() - 32 * 24 * 60 * 60 * 1000).toISOString();
      insertAdSet.run(Number(campaignId), name, targeting, spend, impressions, clicks, ctr, cpc, createdAt);
    }
  }

  console.log('Database seeded with sample Meta Ads data');
}

module.exports = { seedDatabase };
