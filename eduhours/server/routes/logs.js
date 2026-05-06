// server/routes/logs.js
import express from 'express';
import db      from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);
router.use(authorize('admin'));

// GET /api/logs?page=1&limit=20
router.get('/', async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page  || 1));
    const limit = Math.min(100, parseInt(req.query.limit || 20));
    const offset = (page - 1) * limit;

    const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM logs');
    const [rows]        = await db.query(
      'SELECT * FROM logs ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );

    res.json({ logs: rows, total, page, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
