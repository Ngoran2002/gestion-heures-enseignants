import { useApp } from '../context/AppContext';

const ROLE_CONFIG = {
  admin:      { label:'Administrateur', init:'AD', color:'#1565C0', bg:'#e8f0fb', msg:'Administrateur connecté' },
  rh:         { label:'Ressources H.',  init:'RH', color:'#1976D2', bg:'#e8f4fd', msg:'RH connecté' },
  enseignant: { label:'Enseignant',     init:'EN', color:'#0277bd', bg:'#e1f5fe', msg:'Enseignant connecté' },
};

export default function Sidebar({ activePage, onNavigate, nbContestations = 0 }) {
  const { session, logout, data, getMonProfil } = useApp();
  const role      = session?.role || 'admin';
  const cfg       = ROLE_CONFIG[role] || ROLE_CONFIG.admin;
  const monProfil = getMonProfil ? getMonProfil() : null;
  const nomAff    = monProfil
    ? `${monProfil.prenom} ${monProfil.nom}`
    : session?.nom || cfg.label;
  const identifiant = monProfil?.identifiant || session?.identifiant;

  // Navigation selon le rôle
  const NAV = {
    admin: [
      { section: 'Principal' },
      { id:'dashboard',     label:'Tableau de bord',      icon:'⊞' },
      { id:'statistiques',  label:'Statistiques',          icon:'📊' },
      { section: 'Gestion' },
      { id:'enseignants',   label:'Enseignants',           icon:'👤' },
      { id:'matieres',      label:'Matières',              icon:'📚' },
      { id:'heures',        label:'Heures effectuées',     icon:'⏱' },
      { id:'classes',       label:'Classes',               icon:'🏫' },
      { id:'contestations', label:'Contestations',         icon:'⚠', badge: nbContestations },
      { section: 'Rapports' },
      { id:'paiement',      label:'États de paiement',     icon:'💳' },
      { id:'fiche',         label:'Fiche individuelle',    icon:'📋' },
      { id:'exports',       label:'Exports & Impressions', icon:'📤' },
      { section: 'Admin' },
      { id:'utilisateurs',  label:'Utilisateurs',          icon:'👥' },
      { id:'parametres',    label:'Paramètres',            icon:'⚙️' },
      { id:'logs',          label:"Journal d'activité",    icon:'📝' },
    ],
    rh: [
      { section: 'Principal' },
      { id:'dashboard',     label:'Tableau de bord',      icon:'⊞' },
      { id:'statistiques',  label:'Statistiques',          icon:'📊' },
      { section: 'Gestion' },
      { id:'enseignants',   label:'Enseignants',           icon:'👤' },
      { id:'matieres',      label:'Matières',              icon:'📚' },
      { id:'heures',        label:'Heures effectuées',     icon:'⏱' },
      { id:'classes',       label:'Classes',               icon:'🏫' },
      { id:'contestations', label:'Contestations',         icon:'⚠', badge: nbContestations },
      { section: 'Rapports' },
      { id:'paiement',      label:'États de paiement',     icon:'💳' },
      { id:'fiche',         label:'Fiche individuelle',    icon:'📋' },
      { id:'exports',       label:'Exports & Impressions', icon:'📤' },
    ],
    enseignant: [
      { section: 'Mon espace' },
      { id:'fiche',   label:'Ma Fiche',    icon:'📋' },
      { id:'classes', label:'Mes Classes', icon:'🏫' },
      { id:'heures',  label:'Mes Heures',  icon:'⏱' },
    ],
  };

  const items = NAV[role] || NAV.admin;

  return (
    <aside style={{
      width: 224, background: '#fff',
      borderRight: '1px solid #e3eaf7',
      display: 'flex', flexDirection: 'column', flexShrink: 0,
    }}>

      {/* ── Logo ── */}
      <div style={{ borderBottom: '1px solid #e3eaf7' }}>
        <div style={{ background: 'linear-gradient(135deg, #1565C0, #1976D2)', padding: '18px 16px' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', letterSpacing: .3 }}>
            🎓 Gestion H.E.S.
          </div>
          <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,.7)', fontFamily: 'monospace', marginTop: 3 }}>
            {data?.annee || '2024-2025'}
          </div>
        </div>
      </div>

      {/* ── Navigation ── */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
        {items.map((item, i) => {
          if (item.section) {
            return (
              <div key={`s${i}`} style={{
                padding: '12px 16px 4px', fontSize: 10, fontWeight: 700,
                color: '#1565C0', textTransform: 'uppercase',
                letterSpacing: 1, opacity: .7,
              }}>
                {item.section}
              </div>
            );
          }
          const isActive = activePage === item.id;
          return (
            <div key={item.id} onClick={() => onNavigate(item.id)} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 16px', cursor: 'pointer', fontSize: 13.5,
              color:      isActive ? '#1565C0' : '#555',
              background: isActive ? '#e8f0fb' : 'transparent',
              borderLeft: `3px solid ${isActive ? '#1565C0' : 'transparent'}`,
              fontWeight: isActive ? 600 : 400,
              transition: 'all .13s',
            }}>
              <span style={{ fontSize: 14, width: 18, textAlign: 'center', flexShrink: 0 }}>
                {item.icon}
              </span>
              <span style={{ flex: 1 }}>{item.label}</span>
              {/* Badge de notification */}
              {item.badge > 0 && (
                <span style={{
                  background: '#e65100', color: '#fff',
                  fontSize: 10, fontWeight: 700,
                  padding: '1px 6px', borderRadius: 10,
                  minWidth: 18, textAlign: 'center',
                }}>
                  {item.badge}
                </span>
              )}
            </div>
          );
        })}
      </nav>

      {/* ── Footer utilisateur ── */}
      <div style={{ borderTop: '1px solid #e3eaf7', padding: '14px 16px', background: '#f7f9fd' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: cfg.color, color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 700, flexShrink: 0,
          }}>
            {cfg.init}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a18',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {nomAff}
            </div>
            <div style={{
              fontSize: 10.5, color: cfg.color, fontWeight: 600,
              background: cfg.bg, padding: '1px 7px', borderRadius: 10,
              display: 'inline-block', marginTop: 2,
            }}>
              {cfg.msg}
            </div>
          </div>
        </div>

        {/* Identifiant enseignant */}
        {role === 'enseignant' && identifiant && (
          <div style={{
            background: '#e8f0fb', borderRadius: 6,
            padding: '5px 10px', marginBottom: 10,
            fontSize: 11, color: '#1565C0',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <span>🔑</span>
            <span>ID : <strong>{identifiant}</strong></span>
          </div>
        )}

        {/* Bouton déconnexion */}
        <button onClick={logout} style={{
          width: '100%', padding: '7px',
          background: 'transparent', border: '1.5px solid #bbcde8',
          borderRadius: 8, color: '#1565C0', fontSize: 12.5,
          fontWeight: 600, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          transition: 'all .14s', fontFamily: 'DM Sans, sans-serif',
        }}
          onMouseEnter={e => { e.currentTarget.style.background='#1565C0'; e.currentTarget.style.color='#fff'; }}
          onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#1565C0'; }}
        >
          🚪 Se déconnecter
        </button>
      </div>
    </aside>
  );
}
