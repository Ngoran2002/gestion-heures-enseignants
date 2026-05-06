// server/routes/matieres.js
import express from 'express';
import db      from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

// GET /api/matieres
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM matieres ORDER BY filiere, niveau, intitule');
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/matieres
router.post('/', authorize('admin', 'rh'), async (req, res) => {
  const { intitule, filiere, niveau, vh_prevu, annee_id } = req.body;
  if (!intitule) return res.status(400).json({ error: 'Intitulé requis.' });
  try {
    const [r] = await db.query(
      'INSERT INTO matieres (intitule, filiere, niveau, vh_prevu, annee_id) VALUES (?, ?, ?, ?, ?)',
      [intitule, filiere, niveau || 'L1', vh_prevu || 30, annee_id || null]
    );
    await db.query('INSERT INTO logs (utilisateur_id, nom_utilisateur, action) VALUES (?, ?, ?)',
      [req.user.id, req.user.nom, `Ajout matière : ${intitule} (${niveau})`]);
    res.status(201).json({ id: r.insertId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/matieres/:id
router.put('/:id', authorize('admin', 'rh'), async (req, res) => {
  const { intitule, filiere, niveau, vh_prevu } = req.body;
  try {
    await db.query(
      'UPDATE matieres SET intitule=?, filiere=?, niveau=?, vh_prevu=? WHERE id=?',
      [intitule, filiere, niveau, vh_prevu, req.params.id]
    );
    res.json({ message: 'Matière modifiée.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/matieres/:id
router.delete('/:id', authorize('admin'), async (req, res) => {
  try {
    await db.query('DELETE FROM matieres WHERE id = ?', [req.params.id]);
    res.json({ message: 'Matière supprimée.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
