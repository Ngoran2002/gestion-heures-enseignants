// fix-passwords.js
// Exécuter UNE SEULE FOIS dans eduhours/server/ :
//   node fix-passwords.js

import bcrypt from 'bcryptjs';
import mysql  from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

const COMPTES = [
  { login: 'admin',         mot_de_passe: '12345',           role: 'admin' },
  { login: 'rhcom',         mot_de_passe: '12345',           role: 'rh' },
  { login: 'ENS_KOUADJ_25', mot_de_passe: 'ENS_KOUADJ_25',  role: 'enseignant' },
  { login: 'ENS_TRAMAM_25', mot_de_passe: 'ENS_TRAMAM_25',  role: 'enseignant' },
  { login: 'ENS_BAMFAT_25', mot_de_passe: 'ENS_BAMFAT_25',  role: 'enseignant' },
  { login: 'ENS_DIALIB_25', mot_de_passe: 'ENS_DIALIB_25',  role: 'enseignant' },
  { login: 'ENS_YAOERI_25', mot_de_passe: 'ENS_YAOERI_25',  role: 'enseignant' },
  { login: 'ENS_COULAR_25', mot_de_passe: 'ENS_COULAR_25',  role: 'enseignant' },
];

async function fix() {
  console.log('\n🔧 Mise à jour des mots de passe...\n');
  let conn;
  try {
    conn = await mysql.createConnection({
      host:     process.env.DB_HOST     || 'localhost',
      port:     process.env.DB_PORT     || 3306,
      database: process.env.DB_NAME     || 'gestion_heures',
      user:     process.env.DB_USER     || 'root',
      password: process.env.DB_PASSWORD || '',
    });
    console.log('✅ Connecté à MySQL :', process.env.DB_NAME || 'gestion_heures');
    console.log('');

    for (const c of COMPTES) {
      const hash = await bcrypt.hash(c.mot_de_passe, 10);
      const [r]  = await conn.execute(
        'UPDATE utilisateurs SET mot_de_passe = ? WHERE login = ?',
        [hash, c.login]
      );
      if (r.affectedRows > 0) {
        console.log(`✅ [${c.role.padEnd(10)}] login: ${c.login.padEnd(18)} | Mis à jour`);
      } else {
        console.log(`⚠️  Non trouvé : ${c.login} — vérifiez la base`);
      }
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📋 RÉCAPITULATIF DES ACCÈS :');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('   Administrateur  →  login: admin');
    console.log('   Ressources H.   →  login: rhcom');
    console.log('   Kouassi Adjoua  →  login: ENS_KOUADJ_25');
    console.log('   Traoré Mamadou  →  login: ENS_TRAMAM_25');
    console.log('   Bamba Fatoumata →  login: ENS_BAMFAT_25');
    console.log('   Diallo Ibrahim  →  login: ENS_DIALIB_25');
    console.log('   Yao Eric        →  login: ENS_YAOERI_25');
    console.log('   Coulibaly Mariam→  login: ENS_COULAR_25');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n🎉 Terminé ! Lance npm run dev et ouvre http://localhost:3000\n');

  } catch (err) {
    console.error('\n❌ Erreur :', err.message);
    console.error('   → XAMPP/WAMP démarré ? MySQL actif ?');
    console.error('   → Base "gestion_heures" importée dans phpMyAdmin ?');
    console.error('   → server/.env correctement configuré ?\n');
  } finally {
    if (conn) await conn.end();
  }
}

fix();
