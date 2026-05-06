// server/routes/heures.js
import express from 'express';
import db      from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

// GET /api/heures — filtré selon le rôle
router.get('/', async (req, res) => {
  try {
    let sql = `
      SELECT h.*, e.nom, e.prenom, e.identifiant,
             m.intitule AS matiere, m.niveau, m.filiere
      FROM heures_effectuees h
      JOIN enseignants e ON h.enseignant_id = e.id
      JOIN matieres    m ON h.matiere_id    = m.id
      WHERE 1=1
    `;
    const params = [];

    // Enseignant : uniquement ses propres heures
    if (req.user.role === 'enseignant') {
      sql += ' AND h.enseignant_id = (SELECT id FROM enseignants WHERE utilisateur_id = ? LIMIT 1)';
      params.push(req.user.id);
    } else {
      if (req.query.enseignant_id) {
        sql += ' AND h.enseignant_id = ?';
        params.push(req.query.enseignant_id);
      }
    }

    if (req.query.annee_id) {
      sql += ' AND h.annee_id = ?';
      params.push(req.query.annee_id);
    }

    sql += ' ORDER BY h.date_cours DESC';
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/heures — saisir (admin/rh)
router.post('/', authorize('admin', 'rh'), async (req, res) => {
  const { enseignant_id, matiere_id, date_cours, type_heure, duree, salle, observations, annee_id } = req.body;
  if (!enseignant_id || !matiere_id || !date_cours || !type_heure || !duree) {
    return res.status(400).json({ error: 'Champs obligatoires manquants.' });
  }
  try {
    const [result] = await db.query(
      `INSERT INTO heures_effectuees
         (enseignant_id, matiere_id, date_cours, type_heure, duree, salle, observations, saisie_par, annee_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [enseignant_id, matiere_id, date_cours, type_heure, duree,
       salle || null, observations || null, req.user.id, annee_id || 1]
    );

    // Récupérer le nom de l'enseignant pour le log
    const [[ens]] = await db.query('SELECT prenom, nom FROM enseignants WHERE id = ?', [enseignant_id]);
    await db.query(
      'INSERT INTO logs (utilisateur_id, nom_utilisateur, action) VALUES (?, ?, ?)',
      [req.user.id, req.user.nom,
       `Saisie ${type_heure} ${duree}h — ${ens ? ens.prenom + ' ' + ens.nom : '?'} le ${date_cours}`]
    );
    res.status(201).json({ id: result.insertId, message: 'Heures enregistrées.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/heures/:id/contester — l'enseignant conteste une heure
router.patch('/:id/contester', async (req, res) => {
  const { motif } = req.body;
  if (!motif || !motif.trim()) {
    return res.status(400).json({ error: 'Le motif de contestation est requis.' });
  }
  try {
    // Vérifier que l'heure appartient bien à l'enseignant connecté
    const [[heure]] = await db.query(
      'SELECT h.*, e.utilisateur_id FROM heures_effectuees h JOIN enseignants e ON h.enseignant_id = e.id WHERE h.id = ?',
      [req.params.id]
    );

    if (!heure) return res.status(404).json({ error: 'Séance introuvable.' });

    // Un enseignant ne peut contester que ses propres heures
    if (req.user.role === 'enseignant' && heure.utilisateur_id !== req.user.id) {
      return res.status(403).json({ error: 'Vous ne pouvez contester que vos propres heures.' });
    }

    await db.query(
      `UPDATE heures_effectuees
       SET conteste = 1, motif_contestation = ?, conteste_le = NOW()
       WHERE id = ?`,
      [motif.trim(), req.params.id]
    );

    // Log de la contestation
    await db.query(
      'INSERT INTO logs (utilisateur_id, nom_utilisateur, action) VALUES (?, ?, ?)',
      [req.user.id, req.user.nom,
       `Contestation séance #${req.params.id} — Motif : ${motif.substring(0, 100)}`]
    );

    res.json({ message: 'Contestation enregistrée. Le service RH sera notifié.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/heures/:id/valider — admin/rh valide une contestation
router.patch('/:id/valider', authorize('admin', 'rh'), async (req, res) => {
  try {
    await db.query(
      'UPDATE heures_effectuees SET conteste = 0, motif_contestation = NULL, conteste_le = NULL WHERE id = ?',
      [req.params.id]
    );
    await db.query(
      'INSERT INTO logs (utilisateur_id, nom_utilisateur, action) VALUES (?, ?, ?)',
      [req.user.id, req.user.nom, `Contestation séance #${req.params.id} — Résolue par ${req.user.nom}`]
    );
    res.json({ message: 'Contestation résolue.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/heures/:id
router.delete('/:id', authorize('admin', 'rh'), async (req, res) => {
  try {
    const [[h]] = await db.query('SELECT * FROM heures_effectuees WHERE id = ?', [req.params.id]);
    if (!h) return res.status(404).json({ error: 'Séance introuvable.' });
    await db.query('DELETE FROM heures_effectuees WHERE id = ?', [req.params.id]);
    await db.query(
      'INSERT INTO logs (utilisateur_id, nom_utilisateur, action) VALUES (?, ?, ?)',
      [req.user.id, req.user.nom, `Suppression séance #${req.params.id}`]
    );
    res.json({ message: 'Séance supprimée.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
