// server/config/db.js
// Connexion à la base de données MySQL via mysql2

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Pool de connexions (meilleur que connexion unique)
const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     process.env.DB_PORT     || 3306,
  database: process.env.DB_NAME     || 'eduhours',
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
  charset: 'utf8mb4',
});

// Tester la connexion au démarrage
export async function testConnection() {
  try {
    const conn = await pool.getConnection();
    console.log(`✅ MySQL connecté — ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`);
    conn.release();
  } catch (err) {
    console.error('❌ Erreur connexion MySQL :', err.message);
    console.error('   Vérifiez les variables dans server/.env');
    process.exit(1);
  }
}

export default pool;
