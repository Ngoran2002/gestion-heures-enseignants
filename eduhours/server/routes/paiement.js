// server/routes/paiement.js
import express from 'express';
import db      from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);
router.use(authorize('admin', 'rh'));

// GET /api/paiement?annee_id=1 — calcul des paiements
router.get('/', async (req, res) => {
  try {
    // Récupérer la config de l'année
    const anneeId = req.query.annee_id || 1;
    const [[annee]] = await db.query('SELECT * FROM annees_academiques WHERE id = ?', [anneeId]);
    if (!annee) return res.status(404).json({ error: 'Année introuvable.' });

    // Récupérer les enseignants actifs
    const [enseignants] = await db.query(
      'SELECT * FROM enseignants WHERE actif = 1 ORDER BY nom, prenom'
    );

    // Calculer les heures par enseignant
    const results = await Promise.all(enseignants.map(async (e) => {
      const [hs] = await db.query(
        'SELECT type_heure, SUM(duree) AS total FROM heures_effectuees WHERE enseignant_id = ? AND annee_id = ? GROUP BY type_heure',
        [e.id, anneeId]
      );

      const cm = hs.find(h => h.type_heure === 'CM')?.total || 0;
      const td = hs.find(h => h.type_heure === 'TD')?.total || 0;
      const tp = hs.find(h => h.type_heure === 'TP')?.total || 0;

      const totH     = cm + td + tp;
      const totEquiv = cm * annee.equiv_cm_td + td + tp;
      const norm     = e.statut === 'Permanent' ? annee.heures_norm_perm : 0;
      const hCompl   = Math.max(totEquiv - norm, 0);
      const montant  = cm * annee.taux_cm + td * annee.taux_td + tp * annee.taux_tp;

      return { ...e, cm, td, tp, totH, totEquiv, norm, hCompl: parseFloat(hCompl.toFixed(2)), montant };
    }));

    const totalBudget = results.reduce((s, r) => s + r.montant, 0);
    res.json({ annee, enseignants: results, totalBudget });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
