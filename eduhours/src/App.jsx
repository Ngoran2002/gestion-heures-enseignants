import { useState, useEffect } from 'react';
import { useApp } from './context/AppContext';

import Sidebar              from './components/Sidebar';
import LoginPage            from './pages/LoginPage';
import Dashboard            from './pages/Dashboard';
import StatistiquesPage     from './pages/StatistiquesPage';
import EnseignantsPage      from './pages/EnseignantsPage';
import MatieresPage         from './pages/MatieresPage';
import HeuresPage           from './pages/HeuresPage';
import PaiementPage         from './pages/PaiementPage';
import FichePage            from './pages/FichePage';
import ParametresPage       from './pages/ParametresPage';
import LogsPage             from './pages/LogsPage';
import UtilisateursPage     from './pages/UtilisateursPage';
import ExportPage           from './pages/ExportPage';
import MesClassesPage       from './pages/MesClassesPage';
import ContestationsPage    from './pages/ContestationsPage';

const PAGE_LABELS = {
  dashboard:      'Tableau de bord',
  statistiques:   'Statistiques',
  enseignants:    'Enseignants',
  matieres:       'Matières',
  heures:         'Heures effectuées',
  classes:        'Classes',
  contestations:  'Contestations',
  paiement:       'États de paiement',
  fiche:          'Fiche individuelle',
  parametres:     'Paramètres',
  logs:           "Journal d'activité",
  utilisateurs:   'Utilisateurs',
  exports:        'Exports & Impressions',
};

const PAGE_ICONS = {
  dashboard:'⊞', statistiques:'📊', enseignants:'👤', matieres:'📚',
  heures:'⏱', classes:'🏫', contestations:'⚠', paiement:'💳',
  fiche:'📋', parametres:'⚙️', logs:'📝', utilisateurs:'👥', exports:'📤',
};

function PageRenderer({ page }) {
  switch (page) {
    case 'dashboard':     return <Dashboard />;
    case 'statistiques':  return <StatistiquesPage />;
    case 'enseignants':   return <EnseignantsPage />;
    case 'matieres':      return <MatieresPage />;
    case 'heures':        return <HeuresPage />;
    case 'classes':       return <MesClassesPage />;
    case 'contestations': return <ContestationsPage />;
    case 'paiement':      return <PaiementPage />;
    case 'fiche':         return <FichePage />;
    case 'parametres':    return <ParametresPage />;
    case 'logs':          return <LogsPage />;
    case 'utilisateurs':  return <UtilisateursPage />;
    case 'exports':       return <ExportPage />;
    default:              return <Dashboard />;
  }
}

function SaveIndicator() {
  const { loading } = useApp();
  return (
    <span style={{
      display: 'flex', alignItems: 'center', gap: 5,
      fontSize: 11.5, fontFamily: 'var(--mono)',
      color: loading ? '#e65100' : '#1565C0',
    }}>
      <span style={{ fontSize: 10 }}>●</span>
      {loading ? 'Chargement…' : 'Connecté à MySQL'}
    </span>
  );
}

export default function App() {
  const { session, data, heures, loading } = useApp();
  const [page, setPage] = useState('dashboard');

  // Page par défaut selon le rôle
  useEffect(() => {
    if (!session) return;
    if (session.role === 'enseignant') setPage('fiche');
    else setPage('dashboard');
  }, [session?.role]);

  if (!session) return <LoginPage />;

  if (loading && !data.enseignants.length) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', flexDirection: 'column', gap: 12,
        background: 'linear-gradient(135deg, #e8f0fb, #fff)',
      }}>
        <div style={{ fontSize: 48 }}>🎓</div>
        <div style={{ fontSize: 16, color: '#1565C0', fontWeight: 600 }}>Chargement des données…</div>
        <div style={{ fontSize: 12, color: '#888' }}>Connexion à MySQL en cours</div>
      </div>
    );
  }

  // Compter les contestations en attente (pour badge)
  const nbContestations = (heures || data.heures || [])
    .filter(h => h.conteste === 1 || h.conteste === true).length;

  return (
    <div className="app-layout">
      <Sidebar
        activePage={page}
        onNavigate={setPage}
        nbContestations={nbContestations}
      />
      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 16 }}>{PAGE_ICONS[page]}</span>
            <span className="topbar-title">{PAGE_LABELS[page] || ''}</span>
            {page === 'contestations' && nbContestations > 0 && (
              <span style={{
                background: '#e65100', color: '#fff', fontSize: 11,
                fontWeight: 700, padding: '2px 8px', borderRadius: 10,
              }}>
                {nbContestations}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <SaveIndicator />
            <span style={{
              fontSize: 12, color: '#1565C0', background: '#e8f0fb',
              padding: '3px 10px', borderRadius: 5,
              fontFamily: 'var(--mono)', fontWeight: 600,
            }}>
              {data.annee}
            </span>
          </div>
        </header>
        <main className="page-content">
          <PageRenderer page={page} />
        </main>
      </div>
    </div>
  );
}
