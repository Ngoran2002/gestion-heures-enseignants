import express   from 'express';
import cors      from 'cors';
import dotenv    from 'dotenv';
import { testConnection } from './config/db.js';

import authRoutes        from './routes/auth.js';
import enseignantsRoutes from './routes/enseignants.js';
import matieresRoutes    from './routes/matieres.js';
import heuresRoutes      from './routes/heures.js';
import paiementRoutes    from './routes/paiement.js';
import logsRoutes        from './routes/logs.js';
import anneesRoutes      from './routes/annees.js';

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 5000;

// ── CORS — autoriser toutes les origines localhost ──────────────────
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:3001',
  ],
  credentials: true,
  methods: ['GET','POST','PUT','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes API ──────────────────────────────────────────────────────
app.use('/api/auth',        authRoutes);
app.use('/api/enseignants', enseignantsRoutes);
app.use('/api/matieres',    matieresRoutes);
app.use('/api/heures',      heuresRoutes);
app.use('/api/paiement',    paiementRoutes);
app.use('/api/logs',        logsRoutes);
app.use('/api/annees',      anneesRoutes);

// ── Santé ───────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', app: 'Gestion Heures Enseignants Supérieurs', version: '1.0.0' });
});

// ── 404 ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} introuvable` });
});

// ── Erreur globale ───────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Erreur serveur', detail: err.message });
});

// ── Démarrage ────────────────────────────────────────────────────────
async function start() {
  await testConnection();
  app.listen(PORT, () => {
    console.log(`\n✅ Serveur "Gestion Heures Enseignants Supérieurs" démarré`);
    console.log(`   → http://localhost:${PORT}`);
    console.log(`   → Environnement : ${process.env.NODE_ENV}`);
    console.log(`   → Base de données : ${process.env.DB_NAME}@${process.env.DB_HOST}\n`);
  });
}

start();
