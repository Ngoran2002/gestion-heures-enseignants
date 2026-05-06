import { useState } from 'react';
import { useApp } from '../context/AppContext';

const PROFILS = [
  { role: 'admin',      label: 'Administrateur', icon: '⚙️', login: 'admin' },
  { role: 'rh',         label: 'Ressources H.',  icon: '👥', login: 'rhcom' },
  { role: 'enseignant', label: 'Enseignant',      icon: '🎓', login: 'ENS_KOUADJ_25' },
];

export default function LoginPage() {
  const { login, loading } = useApp();
  const [selected,    setSelected]    = useState(null);
  const [identifiant, setIdentifiant] = useState('');
  const [pass,        setPass]        = useState('');
  const [err,         setErr]         = useState('');
  const [showPwd,     setShowPwd]     = useState(false);

  const doLogin = async () => {
    if (!identifiant.trim()) { setErr('Veuillez saisir votre identifiant.'); return; }
    if (!pass.trim())        { setErr('Veuillez saisir votre mot de passe.'); return; }
    setErr('');
    const result = await login(identifiant.trim(), pass.trim());
    if (!result.ok) setErr(result.error || 'Identifiant ou mot de passe incorrect.');
  };

  const selectProfil = (i) => {
    setSelected(i);
    setIdentifiant(PROFILS[i].login);
    setPass(''); // On laisse le mot de passe vide pour la saisie manuelle
    setErr('');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0d47a1 0%, #1565C0 50%, #42a5f5 100%)',
    }}>
      <div style={{
        background: '#fff',
        borderRadius: 18,
        padding: '40px 36px',
        width: 420,
        boxShadow: '0 20px 60px rgba(13,71,161,.3)',
        border: '1px solid rgba(255,255,255,.3)',
      }}>

        {/* ── En-tête ── */}
        <div style={{
          background: 'linear-gradient(135deg, #1565C0, #1976D2)',
          borderRadius: 14,
          padding: '22px 24px',
          marginBottom: 28,
          textAlign: 'center',
          color: '#fff',
          boxShadow: '0 4px 16px rgba(21,101,192,.3)',
        }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>🎓</div>
          <div style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.3, letterSpacing: -.3 }}>
            Gestion des Heures<br/>Enseignants du Supérieur
          </div>
          <div style={{ fontSize: 12, opacity: .75, marginTop: 8 }}>
            Connectez-vous à votre espace personnel
          </div>
        </div>

      {/* ── Sélection du profil ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 24 }}>
        {PROFILS.map((p, i) => (
          <div key={p.role} onClick={() => selectProfil(i)} style={{
            padding: '10px 6px',
            borderRadius: 10,
            border: `2px solid ${selected === i ? '#1565C0' : '#e3eaf7'}`,
            background: selected === i ? '#e8f0fb' : '#fafbff',
            cursor: 'pointer',
            textAlign: 'center',
            transition: 'all .14s',
          }}>
            <div style={{ fontSize: 22, marginBottom: 5 }}>{p.icon}</div>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: selected === i ? '#1565C0' : '#666' }}>
              {p.label}
            </div>
          </div>
        ))}
      </div>

        {/* ── Identifiant ── */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#1565C0',
            display: 'block', marginBottom: 6 }}>
            Identifiant de connexion
          </label>
          <input
            style={{
              width: '100%', padding: '10px 12px',
              border: '1.5px solid #bbcde8', borderRadius: 9,
              fontSize: 14, outline: 'none',
              background: '#f7f9fd', transition: 'border .15s',
              fontFamily: 'DM Sans, sans-serif',
            }}
            value={identifiant}
            onChange={e => { setIdentifiant(e.target.value); setErr(''); }}
            onFocus={e  => e.target.style.borderColor = '#1565C0'}
            onBlur={e   => e.target.style.borderColor = '#bbcde8'}
            placeholder="Identifiant"
          />
        </div>

        {/* ── Mot de passe ── */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#1565C0',
            display: 'block', marginBottom: 6 }}>
            Mot de passe
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type={showPwd ? 'text' : 'password'}
              style={{
                width: '100%', padding: '10px 40px 10px 12px',
                border: '1.5px solid #bbcde8', borderRadius: 9,
                fontSize: 14, outline: 'none',
                background: '#f7f9fd', transition: 'border .15s',
                fontFamily: 'DM Sans, sans-serif',
              }}
              value={pass}
              onChange={e => { setPass(e.target.value); setErr(''); }}
              onFocus={e  => e.target.style.borderColor = '#1565C0'}
              onBlur={e   => e.target.style.borderColor = '#bbcde8'}
              onKeyDown={e => e.key === 'Enter' && doLogin()}
              placeholder="Votre mot de passe"
            />
            <button onClick={() => setShowPwd(!showPwd)} style={{
              position: 'absolute', right: 10, top: '50%',
              transform: 'translateY(-50%)',
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: 16, color: '#888',
            }}>
              {showPwd ? '🙈' : '👁'}
            </button>
          </div>
        </div>

        {/* ── Erreur ── */}
        {err && (
          <div style={{
            background: '#fde8e8', color: '#c62828',
            border: '1px solid #e8c0c0', borderRadius: 9,
            padding: '10px 14px', fontSize: 13, marginBottom: 16,
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            ⚠ {err}
          </div>
        )}

        {/* ── Bouton connexion ── */}
        <button onClick={doLogin} disabled={loading} style={{
          width: '100%', padding: '12px',
          background: loading ? '#90aad4' : 'linear-gradient(135deg, #1565C0, #1976D2)',
          color: '#fff', border: 'none', borderRadius: 10,
          fontSize: 15, fontWeight: 700,
          cursor: loading ? 'not-allowed' : 'pointer',
          fontFamily: 'DM Sans, sans-serif',
          boxShadow: '0 4px 14px rgba(21,101,192,.35)',
          transition: 'all .15s',
          letterSpacing: .3,
        }}>
          {loading ? '⏳ Connexion…' : 'Se connecter →'}
        </button>
      </div>
    </div>
  );
}
