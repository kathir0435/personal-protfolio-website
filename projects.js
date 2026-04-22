const router = require('express').Router();
const { pool } = require('../config/database');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');

// GET /api/projects — list all projects
router.get('/', async (req, res) => {
  try {
    const { featured } = req.query;
    let sql = 'SELECT * FROM projects ORDER BY featured DESC, created_at DESC';
    const params = [];
    if (featured === 'true') {
      sql = 'SELECT * FROM projects WHERE featured = true ORDER BY created_at DESC';
    }
    const { rows } = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/projects/:slug — single project
router.get('/:slug', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM projects WHERE slug=$1', [req.params.slug]);
    if (!rows.length) return res.status(404).json({ error: 'Project not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/projects — create (protected)
router.post('/',
  auth,
  body('title').trim().notEmpty(),
  body('slug').trim().notEmpty().matches(/^[a-z0-9-]+$/),
  body('summary').trim().notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { title, slug, summary, body: bodyText, tags, github, demo, featured } = req.body;
    try {
      const { rows } = await pool.query(
        `INSERT INTO projects (title, slug, summary, body, tags, github, demo, featured)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
        [title, slug, summary, bodyText, tags || [], github, demo, featured || false]
      );
      res.status(201).json(rows[0]);
    } catch (err) {
      if (err.code === '23505') return res.status(409).json({ error: 'Slug already exists' });
      res.status(500).json({ error: err.message });
    }
  }
);

// PATCH /api/projects/:id — update (protected)
router.patch('/:id', auth, async (req, res) => {
  const allowed = ['title', 'summary', 'body', 'tags', 'github', 'demo', 'featured'];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([k]) => allowed.includes(k)));
  if (!Object.keys(updates).length) return res.status(400).json({ error: 'No valid fields' });
  const keys = Object.keys(updates);
  const vals = Object.values(updates);
  const sets = keys.map((k, i) => `${k}=$${i + 1}`).join(', ');
  try {
    const { rows } = await pool.query(
      `UPDATE projects SET ${sets} WHERE id=$${keys.length + 1} RETURNING *`,
      [...vals, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/projects/:id — delete (protected)
router.delete('/:id', auth, async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM projects WHERE id=$1', [req.params.id]);
  if (!rowCount) return res.status(404).json({ error: 'Not found' });
  res.json({ message: 'Deleted' });
});

module.exports = router;
