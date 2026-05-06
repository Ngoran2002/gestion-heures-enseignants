-- ═══════════════════════════════════════════════════════════════
--  EduHours — Script de création de la base de données MySQL
--  Exécuter dans phpMyAdmin ou via : mysql -u root -p < schema.sql
-- ═══════════════════════════════════════════════════════════════

CREATE DATABASE IF NOT EXISTS eduhours
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE eduhours;

-- ─────────────────────────────────────────────
--  Table : utilisateurs (comptes de connexion)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS utilisateurs (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nom        VARCHAR(100)  NOT NULL,
  email      VARCHAR(150)  NOT NULL UNIQUE,
  mot_de_passe VARCHAR(255) NOT NULL,         -- bcrypt hash
  role       ENUM('admin','rh','enseignant') NOT NULL DEFAULT 'rh',
  actif      TINYINT(1)    NOT NULL DEFAULT 1,
  created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ─────────────────────────────────────────────
--  Table : annees_academiques
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS annees_academiques (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  libelle           VARCHAR(20)  NOT NULL UNIQUE,   -- ex: "2024-2025"
  taux_cm           DECIMAL(10,2) NOT NULL DEFAULT 3500,
  taux_td           DECIMAL(10,2) NOT NULL DEFAULT 2500,
  taux_tp           DECIMAL(10,2) NOT NULL DEFAULT 2000,
  heures_norm_perm  INT           NOT NULL DEFAULT 192,
  heures_norm_vac   INT           NOT NULL DEFAULT 0,
  equiv_cm_td       DECIMAL(4,2)  NOT NULL DEFAULT 1.5,
  active            TINYINT(1)    NOT NULL DEFAULT 1,
  created_at        TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ─────────────────────────────────────────────
--  Table : enseignants
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS enseignants (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nom           VARCHAR(100)  NOT NULL,
  prenom        VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  NOT NULL UNIQUE,
  grade         ENUM('Assistant','Maître-Assistant','Professeur','Autres') NOT NULL,
  statut        ENUM('Permanent','Vacataire') NOT NULL DEFAULT 'Permanent',
  departement   VARCHAR(100)  NOT NULL,
  taux          DECIMAL(10,2) NOT NULL DEFAULT 3500,
  utilisateur_id INT           NULL,    -- lien vers compte de connexion
  actif         TINYINT(1)    NOT NULL DEFAULT 1,
  created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ─────────────────────────────────────────────
--  Table : matieres
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS matieres (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  intitule  VARCHAR(200) NOT NULL,
  filiere   VARCHAR(100) NOT NULL,
  niveau    ENUM('L1','L2','L3','M1','M2') NOT NULL,
  vh_prevu  INT          NOT NULL DEFAULT 30,
  annee_id  INT          NULL,
  created_at TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (annee_id) REFERENCES annees_academiques(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ─────────────────────────────────────────────
--  Table : heures_effectuees
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS heures_effectuees (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  enseignant_id  INT          NOT NULL,
  matiere_id     INT          NOT NULL,
  date_cours     DATE         NOT NULL,
  type_heure     ENUM('CM','TD','TP') NOT NULL,
  duree          DECIMAL(5,2) NOT NULL,          -- en heures, ex: 1.5
  salle          VARCHAR(50)  NULL,
  observations   TEXT         NULL,
  saisie_par     INT          NULL,              -- utilisateur qui a saisi
  annee_id       INT          NULL,
  created_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (enseignant_id) REFERENCES enseignants(id) ON DELETE CASCADE,
  FOREIGN KEY (matiere_id)    REFERENCES matieres(id)    ON DELETE CASCADE,
  FOREIGN KEY (saisie_par)    REFERENCES utilisateurs(id) ON DELETE SET NULL,
  FOREIGN KEY (annee_id)      REFERENCES annees_academiques(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ─────────────────────────────────────────────
--  Table : logs (journal d'activité)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS logs (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  utilisateur_id INT          NULL,
  nom_utilisateur VARCHAR(100) NOT NULL,         -- snapshot du nom
  action         TEXT         NOT NULL,
  created_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ═══════════════════════════════════════════════════════════════
--  Données initiales (démo)
-- ═══════════════════════════════════════════════════════════════

-- Année académique
INSERT INTO annees_academiques (libelle, taux_cm, taux_td, taux_tp, heures_norm_perm, equiv_cm_td)
VALUES ('2024-2025', 3500, 2500, 2000, 192, 1.5);

-- Comptes utilisateurs (mot de passe = "1234" hashé avec bcrypt)
-- Hash bcrypt de "1234" : $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
INSERT INTO utilisateurs (nom, email, mot_de_passe, role) VALUES
  ('Administrateur', 'admin@univ.ci',     '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin'),
  ('Service RH',     'rh@univ.ci',        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'rh'),
  ('Kouassi Adjoua', 'a.kouassi@univ.ci', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'enseignant');

-- Enseignants
INSERT INTO enseignants (nom, prenom, email, grade, statut, departement, taux) VALUES
  ('Kouassi',   'Adjoua',    'a.kouassi@univ.ci',  'Maître-Assistant', 'Permanent', 'Informatique',  3500),
  ('Traoré',    'Mamadou',   'm.traore@univ.ci',   'Professeur',       'Permanent', 'Mathématiques', 3500),
  ('Bamba',     'Fatoumata', 'f.bamba@univ.ci',    'Assistant',        'Vacataire', 'Informatique',  2500),
  ('Diallo',    'Ibrahim',   'i.diallo@univ.ci',   'Maître-Assistant', 'Vacataire', 'Physique',      3000),
  ('Yao',       'Eric',      'e.yao@univ.ci',      'Assistant',        'Permanent', 'Mathématiques', 2800),
  ('Coulibaly', 'Mariam',    'm.coulibaly@univ.ci','Professeur',       'Permanent', 'Physique',      4000);

-- Matières
INSERT INTO matieres (intitule, filiere, niveau, vh_prevu, annee_id) VALUES
  ('Programmation Web',      'Informatique',   'L2', 45, 1),
  ('Algorithmes Avancés',    'Informatique',   'L3', 60, 1),
  ('Analyse Numérique',      'Mathématiques',  'L2', 45, 1),
  ('Mécanique Quantique',    'Physique',       'M1', 30, 1),
  ('Base de Données',        'Informatique',   'L3', 40, 1),
  ('Statistiques Appliquées','Mathématiques',  'L1', 30, 1),
  ('Thermodynamique',        'Physique',       'L2', 36, 1);

-- Log initial
INSERT INTO logs (nom_utilisateur, action) VALUES
  ('Système', 'Initialisation base de données EduHours 2024-2025');
