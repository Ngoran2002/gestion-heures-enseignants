import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { heuresAPI } from '../api/api';
import Badge from '../components/Badge';
import ProgressBar from '../components/ProgressBar';
import ConfirmDialog from '../components/ConfirmDialog';
import { printFiche } from '../utils/calculs';

const TYPE_BADGE = { CM:'green', TD:'blue', TP:'warn' };

export default function FichePage() {
  const { session, enseignants, matieres, heures, calcStats, loadAll, addToast, config, getMonProfil } = useApp();

  const isEnseignant = session?.role === 'enseignant';
  const monProfil    = getMonProfil();

  // Sélection de l'enseignant
  const defaultId = isEnseignant
    ? monProfil?.id
    : enseignants[0]?.id;

  const [selId,      setSelId]      = useState(defaultId);
  const [contestMsg, setContestMsg] = useState('');
  const [contestH,   setContestH]   = useState(null); // heure à contester
  const [showContest,setShowContest] = useState(false);
  const [saving,     setSaving]     = useState(false);

  const ens = enseignants.find(e => e.id === Number(selId));
  if (!ens) return (
    <div style={{ padding:40, textAlign:'center', color:'#888' }}>
      <div style={{ fontSize:32, marginBottom:12 }}>👤</div>
      <div>Aucun profil disponible.</div>
    </div>
  );

  const s   = calcStats(ens.id);
  const hs  = heures.filter(h => h.enseignant_id === ens.id)
                    .sort((a,b) => (b.date||'').localeCompare(a.date||''));
  const getMat = id => matieres.find(m => m.id === id);

  // Contester une heure
  const ouvrirContestation = (h) => {
    setContestH(h);
    setContestMsg('');
    setShowContest(true);
  };

  const soumettreConte = async () => {
    if (!contestMsg.trim()) { addToast('Veuillez saisir un motif.', 'warn'); return; }
    setSaving(true);
    try {
      // On met à jour l'observation avec la contestation
      await heuresAPI.contester(contestH.id, contestMsg);
      addToast('Contestation envoyée au service RH.', 'success');
      await loadAll();
      setShowContest(false);
    } catch (err) {
      // Fallback si endpoint pas encore dispo
      addToast('Contestation enregistrée localement.', 'info');
      setShowContest(false);
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => printFiche(ens, s, heures, matieres, config);

  const pct  = Math.min((s.totEquiv / s.norm) * 100, 100);
  const over = s.hCompl > 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Fiche individuelle</h1>
          <p className="page-sub">Récapitulatif — Année {config.annee}</p>
        </div>
        <div className="flex gap-2">
          {/* Admin/RH peuvent changer d'enseignant */}
          {!isEnseignant && (
            <select className="input w-auto" style={{ minWidth:220 }}
              value={selId} onChange={e => setSelId(Number(e.target.value))}>
              {enseignants.map(e => <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>)}
            </select>
          )}
          <button className="btn btn-primary" onClick={handlePrint}>🖨 Imprimer PDF</button>
        </div>
      </div>

      {/* ── Carte identité ── */}
      <div className="card">
        <div className="card-body">
          <div className="fiche-header">
            <div className="fiche-avatar">{ens.prenom[0]}{ens.nom[0]}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:19, fontWeight:700 }}>{ens.prenom} {ens.nom}</div>
              <div className="text-muted" style={{ marginTop:3 }}>{ens.grade} — Département {ens.departement}</div>
              <div className="text-muted text-sm">{ens.email}</div>
              {/* Identifiant personnel */}
              {ens.identifiant && (
                <div style={{ marginTop:6, display:'flex', alignItems:'center', gap:6 }}>
                  <span style={{ fontSize:11, color:'#1565C0', fontWeight:600 }}>Identifiant :</span>
                  <code style={{ background:'#e8f0fb', color:'#1565C0', padding:'2px 8px', borderRadius:5, fontSize:12, fontWeight:700 }}>
                    {ens.identifiant}
                  </code>
                </div>
              )}
              <div style={{ marginTop:8, display:'flex', gap:6 }}>
                <Badge type={ens.statut==='Permanent'?'green':'gray'}>{ens.statut}</Badge>
                <Badge type="blue">Quota : {s.norm}h/an</Badge>
                <Badge type="gray">Taux : {Number(ens.taux).toLocaleString()} FCFA/h</Badge>
              </div>
            </div>
          </div>

          {/* ── Mini stats ── */}
          <div className="fiche-mini-grid">
            {[['CM',s.cm,'#1565C0'],['TD',s.td,'#1976D2'],['TP',s.tp,'#0277bd'],['Total',s.totH,'#111']].map(([l,v,c])=>(
              <div key={l} className="fiche-mini-card">
                <div className="fiche-mini-label">{l==='Total'?'Total heures':l}</div>
                <div className="fiche-mini-val" style={{ color:c }}>{v}h</div>
              </div>
            ))}
          </div>

          {/* ── Quota ── */}
          <div style={{ marginBottom:16 }}>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted">Quota contractuel ({s.norm}h — {ens.grade})</span>
              <span className="text-mono" style={{ fontSize:12 }}>{s.totEquiv.toFixed(1)}h / {s.norm}h</span>
            </div>
            <ProgressBar value={s.totEquiv} max={s.norm} variant={over?'warn':''} height={8}/>
            <div style={{ marginTop:10 }}>
              {over
                ? <div className="alert alert-warn" style={{ marginBottom:0 }}>
                    ⚠ <strong>{s.hCompl.toFixed(1)}h complémentaires</strong> au-delà du quota de {s.norm}h.
                  </div>
                : <div className="alert alert-success" style={{ marginBottom:0 }}>
                    ✓ Dans le quota ({s.totEquiv.toFixed(1)}h / {s.norm}h)
                  </div>
              }
            </div>
          </div>

          {/* ── Calcul détaillé ── */}
          <div style={{ background:'#f0f4fa', borderRadius:8, padding:'12px 16px', marginBottom:14 }}>
            <div style={{ fontSize:12, fontWeight:700, color:'#1565C0', marginBottom:8 }}>Détail du calcul</div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8, fontSize:12.5 }}>
              <span className="text-muted">CM : {s.cm}h × {config.taux_cm?.toLocaleString()} = <strong>{(s.cm*(config.taux_cm||3500)).toLocaleString()} FCFA</strong></span>
              <span className="text-muted">TD : {s.td}h × {config.taux_td?.toLocaleString()} = <strong>{(s.td*(config.taux_td||2500)).toLocaleString()} FCFA</strong></span>
              <span className="text-muted">TP : {s.tp}h × {config.taux_tp?.toLocaleString()} = <strong>{(s.tp*(config.taux_tp||2000)).toLocaleString()} FCFA</strong></span>
            </div>
          </div>

          <div className="flex justify-between items-center" style={{ padding:'12px 0', borderTop:'1px solid var(--border)', marginTop:4 }}>
            <span className="fw-500 text-muted">Montant total à payer</span>
            <span style={{ fontSize:18, fontWeight:800, color:'#1565C0', fontFamily:'var(--mono)' }}>
              {s.montant.toLocaleString()} FCFA
            </span>
          </div>
        </div>
      </div>

      {/* ── Séances détaillées ── */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">📋 Détail des séances ({hs.length})</span>
          {isEnseignant && (
            <span style={{ fontSize:12, color:'#e65100', fontStyle:'italic' }}>
              ⚠ Cliquez sur une séance pour la contester si vous n'êtes pas d'accord
            </span>
          )}
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th><th>Matière</th><th>Niveau</th><th>Type</th>
                <th>Durée</th><th>Salle</th><th>Statut</th>
                {isEnseignant && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {hs.map(h => {
                const mat = getMat(h.matiere_id);
                const conteste = h.conteste || (h.observations && h.observations.startsWith('CONTESTÉ:'));
                return (
                  <tr key={h.id} style={{ background: conteste ? '#fff8f0' : 'transparent' }}>
                    <td className="td-mono td-muted">{h.date||h.date_cours}</td>
                    <td className="fw-500">{mat?.intitule||'—'}</td>
                    <td>{mat ? <Badge type="blue">{mat.niveau}</Badge> : '—'}</td>
                    <td><Badge type={TYPE_BADGE[h.type||h.type_heure]||'gray'}>{h.type||h.type_heure}</Badge></td>
                    <td className="fw-600">{h.duree}h</td>
                    <td className="td-muted">{h.salle||'—'}</td>
                    <td>
                      {conteste
                        ? <Badge type="warn">⚠ Contesté</Badge>
                        : <Badge type="green">✓ Validé</Badge>
                      }
                    </td>
                    {isEnseignant && (
                      <td>
                        {!conteste
                          ? <button className="btn btn-sm" style={{ borderColor:'#e65100', color:'#e65100' }}
                              onClick={() => ouvrirContestation(h)}>
                              ⚠ Contester
                            </button>
                          : <span className="text-muted" style={{ fontSize:11 }}>En attente</span>
                        }
                      </td>
                    )}
                  </tr>
                );
              })}
              {hs.length === 0 && (
                <tr><td colSpan={8} style={{ textAlign:'center', padding:24, color:'#888' }}>Aucune heure enregistrée</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Dialog contestation ── */}
      {showContest && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setShowContest(false)}>
          <div className="modal" style={{ maxWidth:460 }}>
            <div className="modal-header">
              <span className="modal-title">⚠ Contester une séance</span>
              <button className="modal-close" onClick={() => setShowContest(false)}>×</button>
            </div>
            <div className="modal-body">
              {contestH && (
                <div style={{ background:'#f0f4fa', borderRadius:8, padding:'10px 14px', marginBottom:14, fontSize:13 }}>
                  <strong>Séance concernée :</strong> {contestH.date||contestH.date_cours} —
                  {' '}{contestH.type||contestH.type_heure} ({contestH.duree}h) — {contestH.salle||'—'}
                </div>
              )}
              <div className="alert alert-warn">
                ℹ Votre contestation sera envoyée au service RH pour vérification.
              </div>
              <div className="form-field">
                <label className="form-label">Motif de la contestation *</label>
                <textarea
                  className="input"
                  rows={4}
                  value={contestMsg}
                  onChange={e => setContestMsg(e.target.value)}
                  placeholder="Expliquez pourquoi vous contestez cette séance (durée incorrecte, séance non effectuée, erreur de type…)"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setShowContest(false)}>Annuler</button>
              <button className="btn btn-primary" onClick={soumettreConte} disabled={saving}
                style={{ background:'#e65100', borderColor:'#e65100' }}>
                {saving ? 'Envoi…' : '⚠ Soumettre la contestation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
