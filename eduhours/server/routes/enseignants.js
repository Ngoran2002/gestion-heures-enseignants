// server/routes/enseignants.js
import express from 'express';
import bcrypt  from 'bcryptjs';
import db      from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

// GET /api/enseignants
router.get('/', async (req, res) => {
  try {
    let sql    = 'SELECT * FROM enseignants WHERE actif = 1 ORDER BY nom, prenom';
    const params = [];
    // Enseignant : uniquement son propre profil
    if (req.user.role === 'enseignant') {
      sql = 'SELECT * FROM enseignants WHERE utilisateur_id = ? AND actif = 1';
      params.push(req.user.id);
    }
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/enseignants/:id
router.get('/:id', async (req, res) => {
  try {
    const [[ens]] = await db.query(
      'SELECT * FROM enseignants WHERE id = ? AND actif = 1', [req.params.id]
    );
    if (!ens) return res.status(404).json({ error: 'Enseignant introuvable.' });
    if (req.user.role === 'enseignant' && ens.utilisateur_id !== req.user.id)
      return res.status(403).json({ error: 'Accès refusé.' });
    res.json(ens);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/enseignants — l'admin/rh choisit identifiant + mot de passe
router.post('/', authorize('admin', 'rh'), async (req, res) => {
  const { nom, prenom, email, grade, statut, departement, taux,
          identifiant, mot_de_passe } = req.body;

  if (!nom || !prenom || !email)
    return res.status(400).json({ error: 'Nom, prénom et email sont requis.' });
  if (!identifiant || identifiant.trim().length < 4)
    return res.status(400).json({ error: 'Identifiant invalide (min. 4 caractères).' });
  if (!mot_de_passe || mot_de_passe.length < 4)
    return res.status(400).json({ error: 'Mot de passe invalide (min. 4 caractères).' });

  try {
    // Vérifier unicité de l'identifiant
    const [[existing]] = await db.query(
      'SELECT id FROM utilisateurs WHERE login = ?', [identifiant.trim()]
    );
    if (existing)
      return res.status(409).json({ error: `L'identifiant "${identifiant}" est déjà utilisé.` });

    // Hash du mot de passe
    const hash = await bcrypt.hash(mot_de_passe, 10);

    // Créer le compte utilisateur
    const [userResult] = await db.query(
      'INSERT INTO utilisateurs (nom, email, login, mot_de_passe, role) VALUES (?, ?, ?, ?, ?)',
      [`${prenom} ${nom}`, email, identifiant.trim(), hash, 'enseignant']
    );
    const utilisateur_id = userResult.insertId;

    // Créer l'enseignant
    const [ensResult] = await db.query(
      `INSERT INTO enseignants
         (nom, prenom, email, identifiant, grade, statut, departement, taux, utilisateur_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [nom, prenom, email, identifiant.trim(),
       grade || 'Assistant', statut || 'Permanent',
       departement, taux || 3500, utilisateur_id]
    );

    await db.query(
      'INSERT INTO logs (utilisateur_id, nom_utilisateur, action) VALUES (?, ?, ?)',
      [req.user.id, req.user.nom,
       `Ajout enseignant : ${prenom} ${nom} — Identifiant : ${identifiant}`]
    );

    res.status(201).json({
      id: ensResult.insertId,
      identifiant: identifiant.trim(),
      message: `Enseignant créé avec succès. Identifiant : ${identifiant}`,
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ error: 'Email ou identifiant déjà utilisé.' });
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/enseignants/:id — modifier infos (pas l'identifiant)
router.put('/:id', authorize('admin', 'rh'), async (req, res) => {
  const { nom, prenom, email, grade, statut, departement, taux } = req.body;
  try {
    await db.query(
      `UPDATE enseignants
       SET nom=?, prenom=?, email=?, grade=?, statut=?, departement=?, taux=?
       WHERE id=?`,
      [nom, prenom, email, grade, statut, departement, taux, req.params.id]
    );
    await db.query(
      'INSERT INTO logs (utilisateur_id, nom_utilisateur, action) VALUES (?, ?, ?)',
      [req.user.id, req.user.nom, `Modification enseignant : ${prenom} ${nom}`]
    );
    res.json({ message: 'Enseignant modifié.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/enseignants/:id — soft delete
router.delete('/:id', authorize('admin'), async (req, res) => {
  try {
    const [[ens]] = await db.query('SELECT * FROM enseignants WHERE id = ?', [req.params.id]);
    if (!ens) return res.status(404).json({ error: 'Enseignant introuvable.' });
    await db.query('UPDATE enseignants SET actif = 0 WHERE id = ?', [req.params.id]);
    await db.query(
      'INSERT INTO logs (utilisateur_id, nom_utilisateur, action) VALUES (?, ?, ?)',
      [req.user.id, req.user.nom,
       `Suppression enseignant : ${ens.prenom} ${ens.nom} (${ens.identifiant})`]
    );
    res.json({ message: 'Enseignant supprimé.' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/enseignants/:id/classes
router.get('/:id/classes', async (req, res) => {
  try {
    if (req.user.role === 'enseignant') {
      const [[ens]] = await db.query(
        'SELECT id FROM enseignants WHERE id = ? AND utilisateur_id = ?',
        [req.params.id, req.user.id]
      );
      if (!ens) return res.status(403).json({ error: 'Accès refusé.' });
    }
    const [rows] = await db.query(
      `SELECT m.id, m.intitule, m.filiere, m.niveau, m.vh_prevu,
              COUNT(h.id) AS nb_seances,
              COALESCE(SUM(h.duree), 0) AS heures_effectuees
       FROM heures_effectuees h
       JOIN matieres m ON h.matiere_id = m.id
       WHERE h.enseignant_id = ?
       GROUP BY m.id, m.intitule, m.filiere, m.niveau, m.vh_prevu
       ORDER BY m.niveau, m.intitule`,
      [req.params.id]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

export default router;
