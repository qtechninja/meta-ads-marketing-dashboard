const SELECT_FIELDS = `
  c.id,
  c.name,
  c.status,
  c.objective,
  c.budget,
  c.spend,
  c.impressions,
  c.clicks,
  c.conversions,
  ROUND(100.0 * c.clicks / NULLIF(c.impressions, 0), 2) as ctr,
  ROUND(c.spend / NULLIF(c.clicks, 0), 2) as cpc,
  ROUND(COALESCE((SELECT AVG(roas) FROM daily_metrics WHERE campaign_id = c.id), 0), 2) as roas,
  c.created_at as createdAt
`;

function getAll(db) {
  return db.prepare(`SELECT ${SELECT_FIELDS} FROM campaigns c ORDER BY c.spend DESC`).all();
}

function getById(db, id) {
  return db.prepare(`SELECT ${SELECT_FIELDS} FROM campaigns c WHERE c.id = ?`).get(id);
}

function create(db, { name, status, objective, budget }) {
  const result = db.prepare(
    'INSERT INTO campaigns (name, status, objective, budget) VALUES (?, ?, ?, ?)'
  ).run(name, status, objective, budget);
  return getById(db, result.lastInsertRowid);
}

function update(db, id, fields) {
  const allowed = ['name', 'status', 'objective', 'budget'];
  const entries = Object.entries(fields).filter(([k]) => allowed.includes(k));
  if (entries.length === 0) return getById(db, id);
  const set = entries.map(([k]) => `${k} = ?`).join(', ');
  const values = entries.map(([, v]) => v);
  db.prepare(`UPDATE campaigns SET ${set} WHERE id = ?`).run(...values, id);
  return getById(db, id);
}

function remove(db, id) {
  return db.prepare('DELETE FROM campaigns WHERE id = ?').run(id);
}

module.exports = { getAll, getById, create, update, remove };
