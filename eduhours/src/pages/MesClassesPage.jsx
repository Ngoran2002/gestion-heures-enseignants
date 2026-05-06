import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Badge from '../components/Badge';
import ProgressBar from '../components/ProgressBar';

export default function MesClassesPage() {
  const { session, enseignants, heures, matieres, getMesClasses, getMonProfil } = useApp();

  const isEnseignant = session?.role === 'enseignant';
  const monProfil    = getMonProfil();

  const [choix, setChoix] = useState(
    isEnseignant ? monProfil?.id : (enseignants[0]?.id || null)
  );

  const ensId  = isEnseignant ? monProfil?.id : choix;
  const ens    = enseignants.find(e => e.id === Number(ensId));
  const classes = ens ? getMesClasses(ens.id) : [];
  const niveaux = [...new Set(classes.map(c => c.niveau))].sort();

  const TYPE_BADGE = { CM:'green', TD:'blue', TP:'warn' };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {isEnseignant ? 'Mes Classes' : 'Classes par Enseignant'}
          </h1>
          <p className="page-sub">
            {ens ? `${ens.prenom} ${ens.nom} — ${classes.length} matière(s)` : ''}
          </p>
        </div>
        {!isEnseignant && (
          <select className="input w-auto" style={{ minWidth: 220 }}
            value={choix || ''} onChange={e => setChoix(Number(e.target.value))}>
            {enseignants.map(e => (
              <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>
            ))}
          </select>
        )}
      </div>

      {!ens ? (
        <div style={{ textAlign:'center', padding:'48px 24px', color:'#888' }}>
          <div style={{ fontSize:36, marginBottom:12 }}>📚</div>
          <div style={{ fontWeight:600, color:'#555' }}>Sélectionnez un enseignant</div>
        </div>
      ) : classes.length === 0 ? (
        <div style={{ textAlign:'center', padding:'48px 24px', color:'#888' }}>
          <div style={{ fontSize:36, marginBottom:12 }}>📚</div>
          <div style={{ fontWeight:600, color:'#555', fontSize:15 }}>Aucune classe assignée</div>
          <div style={{ fontSize:13, marginTop:6 }}>
            Les classes apparaissent dès qu'une heure est enregistrée.
          </div>
        </div>
      ) : (
        <>
          {/* ── Résumé ── */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:20 }}>
            <div className="stat-card" style={{ borderTop:'3px solid #1565C0' }}>
              <div className="stat-label">Total matières</div>
              <div className="stat-value">{classes.length}</div>
            </div>
            <div className="stat-card" style={{ borderTop:'3px solid #1976D2' }}>
              <div className="stat-label">Total séances</div>
              <div className="stat-value">{classes.reduce((s,c) => s + c.seances, 0)}</div>
            </div>
            <div className="stat-card" style={{ borderTop:'3px solid #0277bd' }}>
              <div className="stat-label">Total heures</div>
              <div className="stat-value">{classes.reduce((s,c) => s + c.totalH, 0)}h</div>
            </div>
          </div>

          {/* ── Classes par niveau ── */}
          {niveaux.map(niv => {
            const classesDuNiveau = classes.filter(c => c.niveau === niv);
            return (
              <div key={niv} className="card">
                <div className="card-header" style={{ background:'#e8f0fb' }}>
                  <span className="card-title">
                    🎓 Niveau {niv}
                    <span style={{ marginLeft:8 }}>
                      <Badge type="blue">{classesDuNiveau.length} matière(s)</Badge>
                    </span>
                  </span>
                  <span className="text-muted text-sm">
                    {classesDuNiveau.reduce((s,c) => s + c.totalH, 0)}h effectuées
                  </span>
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Matière</th>
                        <th>Filière</th>
                        <th>V.H prévu</th>
                        <th>H. effectuées</th>
                        <th>Séances</th>
                        <th>Avancement</th>
                      </tr>
                    </thead>
                    <tbody>
                      {classesDuNiveau.map(c => {
                        const pct = Math.min((c.totalH / c.vh_prevu) * 100, 100);
                        return (
                          <tr key={c.id}>
                            <td className="fw-600" style={{ color:'#1565C0' }}>{c.intitule}</td>
                            <td>{c.filiere}</td>
                            <td className="td-mono">{c.vh_prevu}h</td>
                            <td className="td-mono fw-600">{c.totalH}h</td>
                            <td><Badge type="blue">{c.seances} séance(s)</Badge></td>
                            <td style={{ minWidth:160 }}>
                              <div className="flex items-center gap-2">
                                <div style={{ flex:1 }}>
                                  <ProgressBar value={c.totalH} max={c.vh_prevu}
                                    variant={pct >= 100 ? '' : 'info'} height={7}/>
                                </div>
                                <span className="text-muted" style={{ fontSize:11, width:34 }}>
                                  {Math.round(pct)}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}

          {/* ── Calendrier des séances ── */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">📅 Calendrier des séances</span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th><th>Matière</th><th>Niveau</th>
                    <th>Filière</th><th>Type</th><th>Durée</th><th>Salle</th>
                  </tr>
                </thead>
                <tbody>
                  {heures
                    .filter(h => h.enseignant_id === ens.id)
                    .sort((a,b) => (b.date||b.date_cours||'').localeCompare(a.date||a.date_cours||''))
                    .map(h => {
                      const mat = matieres.find(m => m.id === h.matiere_id);
                      const t   = h.type || h.type_heure;
                      return (
                        <tr key={h.id}>
                          <td className="td-mono td-muted">{h.date||h.date_cours}</td>
                          <td className="fw-500">{mat?.intitule || '—'}</td>
                          <td><Badge type="blue">{mat?.niveau || '—'}</Badge></td>
                          <td className="text-muted">{mat?.filiere || '—'}</td>
                          <td><Badge type={TYPE_BADGE[t]||'gray'}>{t}</Badge></td>
                          <td className="fw-600">{h.duree}h</td>
                          <td className="td-muted">{h.salle || '—'}</td>
                        </tr>
                      );
                    })
                  }
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
