// server/routes/annees.js
import express from 'express';
import db      from '../config/db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

// GET /api/annees
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM annees_academiques ORDER BY id DESC');
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/annees/active
router.get('/active', async (req, res) => {
  try {
    const [[row]] = await db.query('SELECT * FROM annees_academiques WHERE active = 1 LIMIT 1');
    res.json(row || null);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
