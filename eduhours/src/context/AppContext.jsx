import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { INITIAL_DATA } from '../data/initialData';
import { calcStats as _calcStats, calcMensuel as _calcMensuel, getQuotaParGrade } from '../utils/calculs';
import { enseignantsAPI, matieresAPI, heuresAPI, authAPI } from '../api/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [session,     setSession]    = useState(null);
  const [token,       setToken]      = useState(() => localStorage.getItem('eduhours_token'));
  const [loading,     setLoading]    = useState(false);
  const [toasts,      setToasts]     = useState([]);
  const [enseignants, setEnseignants] = useState([]);
  const [matieres,    setMatieres]   = useState([]);
  const [heures,      setHeures]     = useState([]);
  const [config,      setConfig]     = useState({
    annee: '2024-2025',
    taux_cm: 3500, taux_td: 2500, taux_tp: 2000,
    heures_norm_perm: 192, heures_norm_vac: 0, equiv_cm_td: 1.5,
  });

  // ── Toasts ──
  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);
  const removeToast = useCallback((id) => setToasts(t => t.filter(x => x.id !== id)), []);

  // ── Chargement données API ──
  const loadAll = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [ens, mat, hrs] = await Promise.all([
        enseignantsAPI.getAll(),
        matieresAPI.getAll(),
        heuresAPI.getAll(),
      ]);
      setEnseignants(ens);
      setMatieres(mat);
      setHeures(hrs.map(h => ({
        ...h,
        date:  h.date_cours  || h.date,
        type:  h.type_heure  || h.type,
        duree: parseFloat(h.duree),
      })));
    } catch (err) {
      // Fallback localStorage si API non dispo
      console.warn('API non disponible, utilisation localStorage');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { if (token) loadAll(); }, [token, loadAll]);

  // ── Auth ──
  const login = useCallback(async (email, mot_de_passe) => {
    setLoading(true);
    try {
      const res = await authAPI.login(email, mot_de_passe);
      localStorage.setItem('eduhours_token', res.token);
      setToken(res.token);
      setSession(res.user);
      addToast(`Bienvenue ${res.user.nom} !`, 'success');
      return { ok: true };
    } catch (err) {
      addToast(err.message, 'error');
      return { ok: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  const logout = useCallback(() => {
    localStorage.removeItem('eduhours_token');
    setToken(null); setSession(null);
    setEnseignants([]); setMatieres([]); setHeures([]);
  }, []);

  // Restaurer session depuis token
  useEffect(() => {
    if (token && !session) {
      authAPI.me().then(user => setSession(user)).catch(() => {
        localStorage.removeItem('eduhours_token');
        setToken(null);
      });
    }
  }, [token, session]);

  // ── Helpers ──

  // Retourne l'enseignant lié à la session en cours (si rôle enseignant)
  const getMonProfil = useCallback(() => {
    if (!session || session.role !== 'enseignant') return null;
    return enseignants.find(e =>
      e.utilisateur_id === session.id ||
      e.email === session.email
    ) || null;
  }, [session, enseignants]);

  // Filtre les heures selon le rôle :
  // - admin/rh : toutes les heures (ou filtré par enseignant_id si fourni)
  // - enseignant : uniquement ses propres heures
  const getHeures = useCallback((enseignant_id = null) => {
    const monProfil = getMonProfil();
    if (session?.role === 'enseignant' && monProfil) {
      return heures.filter(h => h.enseignant_id === monProfil.id);
    }
    if (enseignant_id) return heures.filter(h => h.enseignant_id === enseignant_id);
    return heures;
  }, [session, heures, getMonProfil]);

  // Filtre les enseignants selon le rôle
  const getEnseignants = useCallback(() => {
    const monProfil = getMonProfil();
    if (session?.role === 'enseignant' && monProfil) return [monProfil];
    return enseignants;
  }, [session, enseignants, getMonProfil]);

  // Matières d'un enseignant
  const getMesClasses = useCallback((enseignantId) => {
    const hs = heures.filter(h => h.enseignant_id === enseignantId);
    const matIds = [...new Set(hs.map(h => h.matiere_id))];
    return matieres.filter(m => matIds.includes(m.id)).map(m => {
      const seances = hs.filter(h => h.matiere_id === m.id);
      const totalH  = seances.reduce((s,h) => s + Number(h.duree), 0);
      return { ...m, seances: seances.length, totalH };
    });
  }, [heures, matieres]);

  const getHeuresEnseignant = useCallback((eid) =>
    heures.filter(h => h.enseignant_id === eid),
  [heures]);

  const calcStats = useCallback((eid) => {
    const ens = enseignants.find(e => e.id === eid);
    if (!ens) return { cm:0, td:0, tp:0, totH:0, totEquiv:0, norm:0, hCompl:0, montant:0 };
    // Quota selon le grade (nouveau)
    const configAvecQuota = { ...config, heures_norm_perm: getQuotaParGrade(ens.grade) };
    return _calcStats(ens, heures, configAvecQuota);
  }, [enseignants, heures, config]);

  // data compatible ancienne API
  const data = { ...config, enseignants, matieres, heures, logs: [], users: [] };

  return (
    <AppContext.Provider value={{
      data, config, setConfig,
      enseignants, setEnseignants,
      matieres, setMatieres,
      heures, setHeures,
      session, login, logout, token,
      loading, addToast,
      calcStats, getHeuresEnseignant,
      getMonProfil, getHeures, getEnseignants, getMesClasses,
      loadAll,
    }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </AppContext.Provider>
  );
}

function ToastContainer({ toasts, onRemove }) {
  if (!toasts.length) return null;
  return (
    <div style={{ position:'fixed', bottom:24, right:24, display:'flex', flexDirection:'column', gap:8, zIndex:1000, maxWidth:360 }}>
      {toasts.map(t => (
        <div key={t.id} onClick={() => onRemove(t.id)} style={{
          padding:'11px 16px', borderRadius:9, fontSize:13.5,
          fontFamily:"'DM Sans',sans-serif", cursor:'pointer',
          display:'flex', alignItems:'center', gap:10,
          boxShadow:'0 4px 16px rgba(0,0,0,.14)', animation:'slideIn .2s ease',
          background: t.type==='success'?'#e8f5ef':t.type==='error'?'#fde8e8':t.type==='warn'?'#fff3e0':'#e8f0fb',
          color:      t.type==='success'?'#1b5e20':t.type==='error'?'#c62828':t.type==='warn'?'#e65100':'#1565C0',
          border:`1px solid ${t.type==='success'?'#a5d6a7':t.type==='error'?'#e8c0c0':t.type==='warn'?'#ffcc80':'#bbcde8'}`,
        }}>
          <span style={{fontSize:16}}>{t.type==='success'?'✓':t.type==='error'?'✕':t.type==='warn'?'⚠':'ℹ'}</span>
          <span style={{flex:1}}>{t.message}</span>
          <span style={{opacity:.5,fontSize:14}}>×</span>
        </div>
      ))}
    </div>
  );
}

export const useApp = () => useContext(AppContext);
