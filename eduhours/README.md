# EduHours — Gestion des heures des enseignants du supérieur

Application web React.js complète répondant au cahier des charges (Sujet-2).

---

## 🚀 Installation & Lancement

### Prérequis
- **Node.js** ≥ 18 — [nodejs.org](https://nodejs.org)
- **npm** ≥ 9 (inclus avec Node.js)

### Étapes

```bash
# 1. Décompresser l'archive
unzip eduhours.zip
cd eduhours

# 2. Installer les dépendances
npm install

# 3. Lancer le serveur de développement
npm run dev
```

L'application s'ouvre automatiquement sur **http://localhost:3000**

### Autres commandes
```bash
npm run build    # Build de production → dossier dist/
npm run preview  # Prévisualiser le build
```

---

---

## 📋 Modules & Accès

| Module | Admin | RH | Enseignant |
|--------|-------|----|------------|
| Tableau de bord (graphiques Recharts) | ✅ | ✅ | ❌ |
| Statistiques avancées | ✅ | ✅ | ❌ |
| Gestion enseignants (CRUD + validation) | ✅ | ✅ | ❌ |
| Gestion matières (CRUD + avancement) | ✅ | ✅ | ❌ |
| Saisie heures CM/TD/TP | ✅ | ✅ | ❌ |
| Consultation heures | ✅ | ✅ | ✅ (siennes) |
| États de paiement + export | ✅ | ✅ | ❌ |
| Fiche individuelle + PDF | ✅ | ✅ | ✅ (sienne) |
| Exports CSV & Impressions PDF | ✅ | ✅ | ❌ |
| Sauvegarde / Restauration JSON | ✅ | ✅ | ❌ |
| Gestion des utilisateurs | ✅ | ❌ | ❌ |
| Paramètres (taux, quotas, année) | ✅ | ❌ | ❌ |
| Journal d'activité (filtres + pagination) | ✅ | ❌ | ❌ |

---

## 🗂️ Structure du projet

```
eduhours/
├── index.html               # Point d'entrée HTML
├── vite.config.js           # Configuration Vite (port 3000)
├── package.json             # Dépendances & scripts
├── .gitignore
├── README.md
└── src/
    ├── main.jsx             # Montage React + Provider global
    ├── App.jsx              # Router + SaveIndicator topbar
    ├── index.css            # Design system complet (CSS variables)
    ├── context/
    │   └── AppContext.jsx   # État global, localStorage, toasts, calculs
    ├── data/
    │   └── initialData.js   # Données de démonstration
    ├── components/
    │   ├── Badge.jsx        # Étiquettes colorées
    │   ├── ConfirmDialog.jsx # Dialog de confirmation (remplace window.confirm)
    │   ├── EmptyState.jsx   # État vide avec CTA
    │   ├── Modal.jsx        # Modale réutilisable
    │   ├── ProgressBar.jsx  # Barre de progression
    │   └── Sidebar.jsx      # Navigation latérale avec sections
    ├── pages/
    │   ├── LoginPage.jsx        # Connexion avec sélection de rôle
    │   ├── Dashboard.jsx        # KPIs + graphiques Recharts
    │   ├── StatistiquesPage.jsx # Analyses mensuelles, tendances, filières
    │   ├── EnseignantsPage.jsx  # CRUD + validation + EmptyState
    │   ├── MatieresPage.jsx     # CRUD + avancement volume horaire
    │   ├── HeuresPage.jsx       # Saisie CM/TD/TP + filtres
    │   ├── PaiementPage.jsx     # Calculs + export CSV
    │   ├── FichePage.jsx        # Récapitulatif individuel + PDF
    │   ├── ExportPage.jsx       # CSV, JSON, impressions PDF
    │   ├── UtilisateursPage.jsx # Gestion des comptes
    │   ├── ParametresPage.jsx   # Taux, quotas, réinitialisation
    │   └── LogsPage.jsx         # Journal avec filtre + pagination
    └── utils/
        ├── calculs.js           # calcStats, calcMensuel, exportCSV, exportJSON, importJSON, printFiche
        └── exportPDF.js         # printPaiements, printFiche (HTML print)
```

---

## ⚙️ Technologies

| Technologie | Version | Rôle |
|-------------|---------|------|
| React | 18.x | Framework UI |
| Vite | 5.x | Bundler & dev server |
| Recharts | 2.x | Graphiques (barres, camembert, ligne) |
| CSS Variables | — | Design system complet |
| localStorage | — | Persistance automatique des données |
| DM Sans / DM Mono | — | Typographie (Google Fonts) |

---

## ✨ Fonctionnalités clés

- **Persistance automatique** — toutes les données sont sauvegardées dans le navigateur (localStorage). Elles survivent au rechargement.
- **Calcul automatique** — heures normales vs complémentaires, équivalences CM→TD, montants à payer
- **Toasts** — notifications visuelles sur toutes les actions (ajout, modification, suppression, export)
- **Validation** — formulaires avec erreurs inline
- **ConfirmDialog** — dialogs de confirmation React natifs (aucun `window.confirm`)
- **Export CSV** — compatible Excel / LibreOffice (BOM UTF-8)
- **Export JSON** — sauvegarde complète + restauration
- **Impression PDF** — fiche individuelle + état global de paiement via fenêtre navigateur
- **Graphiques** — BarChart, LineChart, PieChart interactifs (Recharts)

---

## 📅 Projet

- **Sujet** : Cahier des charges — Gestion heures enseignants du supérieur
- **Date limite** : 10 mai 2026 à 23h59
- **Lien dépôt** : https://drive.google.com/drive/folders/1IjnPPKzHECr-Av_KARlEscz4Jt5u9BS0
