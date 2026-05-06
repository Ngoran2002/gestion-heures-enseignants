export const INITIAL_DATA = {
  annee: '2024-2025',
  taux_cm: 3500,
  taux_td: 2500,
  taux_tp: 2000,
  heures_norm_perm: 192,
  heures_norm_vac: 0,
  equiv_cm_td: 1.5,

  enseignants: [
    { id: 1, nom: 'Kouassi', prenom: 'Adjoua', grade: 'Maître-Assistant', statut: 'Permanent', departement: 'Informatique', email: 'a.kouassi@univ.ci', taux: 3500 },
    { id: 2, nom: 'Traoré',  prenom: 'Mamadou', grade: 'Professeur', statut: 'Permanent', departement: 'Mathématiques', email: 'm.traore@univ.ci', taux: 3500 },
    { id: 3, nom: 'Bamba',   prenom: 'Fatoumata', grade: 'Assistant', statut: 'Vacataire', departement: 'Informatique', email: 'f.bamba@univ.ci', taux: 2500 },
    { id: 4, nom: 'Diallo',  prenom: 'Ibrahim', grade: 'Maître-Assistant', statut: 'Vacataire', departement: 'Physique', email: 'i.diallo@univ.ci', taux: 3000 },
    { id: 5, nom: 'Yao',     prenom: 'Eric', grade: 'Assistant', statut: 'Permanent', departement: 'Mathématiques', email: 'e.yao@univ.ci', taux: 2800 },
    { id: 6, nom: 'Coulibaly', prenom: 'Mariam', grade: 'Professeur', statut: 'Permanent', departement: 'Physique', email: 'm.coulibaly@univ.ci', taux: 4000 },
  ],

  matieres: [
    { id: 1, intitule: 'Programmation Web', filiere: 'Informatique', niveau: 'L2', vh_prevu: 45 },
    { id: 2, intitule: 'Algorithmes Avancés', filiere: 'Informatique', niveau: 'L3', vh_prevu: 60 },
    { id: 3, intitule: 'Analyse Numérique', filiere: 'Mathématiques', niveau: 'L2', vh_prevu: 45 },
    { id: 4, intitule: 'Mécanique Quantique', filiere: 'Physique', niveau: 'M1', vh_prevu: 30 },
    { id: 5, intitule: 'Base de Données', filiere: 'Informatique', niveau: 'L3', vh_prevu: 40 },
    { id: 6, intitule: 'Statistiques Appliquées', filiere: 'Mathématiques', niveau: 'L1', vh_prevu: 30 },
    { id: 7, intitule: 'Thermodynamique', filiere: 'Physique', niveau: 'L2', vh_prevu: 36 },
  ],

  heures: [
    { id: 1,  enseignant_id: 1, matiere_id: 1, date: '2025-01-10', type: 'CM', duree: 2,   salle: 'A201',  obs: '' },
    { id: 2,  enseignant_id: 1, matiere_id: 1, date: '2025-01-15', type: 'TD', duree: 2,   salle: 'B104',  obs: '' },
    { id: 3,  enseignant_id: 1, matiere_id: 5, date: '2025-01-20', type: 'TP', duree: 3,   salle: 'Labo1', obs: '' },
    { id: 4,  enseignant_id: 2, matiere_id: 3, date: '2025-01-12', type: 'CM', duree: 3,   salle: 'Amphi1', obs: '' },
    { id: 5,  enseignant_id: 2, matiere_id: 3, date: '2025-01-17', type: 'CM', duree: 2,   salle: 'Amphi1', obs: '' },
    { id: 6,  enseignant_id: 3, matiere_id: 2, date: '2025-01-14', type: 'TD', duree: 2,   salle: 'C302',  obs: '' },
    { id: 7,  enseignant_id: 4, matiere_id: 4, date: '2025-01-16', type: 'CM', duree: 2,   salle: 'D101',  obs: '' },
    { id: 8,  enseignant_id: 5, matiere_id: 3, date: '2025-01-18', type: 'TD', duree: 1.5, salle: 'B201',  obs: '' },
    { id: 9,  enseignant_id: 1, matiere_id: 1, date: '2025-02-05', type: 'CM', duree: 2,   salle: 'A201',  obs: '' },
    { id: 10, enseignant_id: 2, matiere_id: 3, date: '2025-02-08', type: 'TD', duree: 2,   salle: 'B102',  obs: '' },
    { id: 11, enseignant_id: 1, matiere_id: 5, date: '2025-02-10', type: 'CM', duree: 3,   salle: 'A201',  obs: '' },
    { id: 12, enseignant_id: 3, matiere_id: 2, date: '2025-02-12', type: 'TP', duree: 3,   salle: 'Labo2', obs: '' },
    { id: 13, enseignant_id: 2, matiere_id: 6, date: '2025-02-14', type: 'CM', duree: 2,   salle: 'Amphi2', obs: '' },
    { id: 14, enseignant_id: 5, matiere_id: 6, date: '2025-02-16', type: 'TD', duree: 1.5, salle: 'B301',  obs: '' },
    { id: 15, enseignant_id: 6, matiere_id: 4, date: '2025-02-18', type: 'CM', duree: 3,   salle: 'D201',  obs: '' },
    { id: 16, enseignant_id: 6, matiere_id: 7, date: '2025-02-20', type: 'CM', duree: 2,   salle: 'Amphi1', obs: '' },
    { id: 17, enseignant_id: 6, matiere_id: 7, date: '2025-03-03', type: 'TD', duree: 2,   salle: 'C101',  obs: '' },
  ],

  logs: [
    { id: 1, user: 'Admin', action: 'Création application EduHours 2024-2025', date: '2025-01-01 08:00' },
    { id: 2, user: 'Admin', action: 'Paramétrage taux horaires : CM 3500 | TD 2500 | TP 2000 FCFA', date: '2025-01-02 10:00' },
    { id: 3, user: 'Admin', action: 'Ajout enseignant : Kouassi Adjoua (Maître-Assistant)', date: '2025-01-05 09:12' },
    { id: 4, user: 'RH',    action: 'Saisie heures CM – Traoré Mamadou (3h) le 2025-01-12', date: '2025-01-12 14:30' },
    { id: 5, user: 'RH',    action: 'Ajout matière : Base de Données (L3 Informatique)', date: '2025-01-08 11:15' },
  ],

  users: [
    { id: 1, nom: 'Administrateur',   email: 'admin@univ.ci',       role: 'admin',      enseignant_id: null },
    { id: 2, nom: 'Service RH',       email: 'rh@univ.ci',          role: 'rh',         enseignant_id: null },
    { id: 3, nom: 'Kouassi Adjoua',   email: 'a.kouassi@univ.ci',   role: 'enseignant', enseignant_id: 1    },
    { id: 4, nom: 'Traoré Mamadou',   email: 'm.traore@univ.ci',    role: 'enseignant', enseignant_id: 2    },
    { id: 5, nom: 'Bamba Fatoumata',  email: 'f.bamba@univ.ci',     role: 'enseignant', enseignant_id: 3    },
  ],
};
