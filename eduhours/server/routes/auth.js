// server/routes/auth.js
import express  from 'express';
import bcrypt   from 'bcryptjs';
import jwt      from 'jsonwebtoken';
import db       from '../config/db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// POST /api/auth/login — accepte login OU email + mot de passe
router.post('/login', async (req, res) => {
  const { email, mot_de_passe, login } = req.body;
  const identifiant = login || email;

  if (!identifiant || !mot_de_passe) {
    return res.status(400).json({ error: 'Identifiant et mot de passe requis.' });
  }

  try {
    // Chercher par login OU par email
    const [rows] = await db.query(
      `SELECT u.*, e.id AS enseignant_id, e.identifiant AS ens_identifiant,
              e.nom AS ens_nom, e.prenom AS ens_prenom, e.grade, e.departement
       FROM utilisateurs u
       LEFT JOIN enseignants e ON e.utilisateur_id = u.id
       WHERE (u.login = ? OR u.email = ?) AND u.actif = 1`,
      [identifiant, identifiant]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Identifiant ou mot de passe incorrect.' });
    }

    const user  = rows[0];
    const valid = await bcrypt.compare(mot_de_passe, user.mot_de_passe);

    if (!valid) {
      return res.status(401).json({ error: 'Identifiant ou mot de passe incorrect.' });
    }

    // Log de connexion
    await db.query(
      'INSERT INTO logs (utilisateur_id, nom_utilisateur, action) VALUES (?, ?, ?)',
      [user.id, user.nom, `Connexion — rôle : ${user.role}`]
    );

    const token = jwt.sign(
      {
        id:             user.id,
        email:          user.email,
        login:          user.login,
        role:           user.role,
        nom:            user.nom,
        enseignant_id:  user.enseignant_id || null,
        identifiant:    user.ens_identifiant || user.login,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    res.json({
      token,
      user: {
        id:            user.id,
        nom:           user.nom,
        email:         user.email,
        login:         user.login,
        role:          user.role,
        enseignant_id: user.enseignant_id || null,
        identifiant:   user.ens_identifiant || user.login,
        grade:         user.grade || null,
        departement:   user.departement || null,
      },
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.nom, u.email, u.login, u.role,
              e.id AS enseignant_id, e.identifiant,
              e.grade, e.departement, e.prenom
       FROM utilisateurs u
       LEFT JOIN enseignants e ON e.utilisateur_id = u.id
       WHERE u.id = ?`,
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Introuvable.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
