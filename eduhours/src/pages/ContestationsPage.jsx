import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { heuresAPI } from '../api/api';
import Badge from '../components/Badge';

export default function ContestationsPage() {
  const { heures, enseignants, matieres, addToast, loadAll } = useApp();
  const [resolving, setResolving] = useState(null);

  const getEns = id => enseignants.find(e => e.id === id);
  const getMat = id => matieres.find(m => m.id === id);

  // Filtrer les heures contestées
  const contestees = heures
    .filter(h => h.conteste === 1 || h.conteste === true)
    .sort((a, b) => (b.conteste_le || '').localeCompare(a.conteste_le || ''));

  const resoudre = async (h) => {
    setResolving(h.id);
    try {
      await heuresAPI.valider(h.id);
      addToast('Contestation résolue avec succès.', 'success');
      await loadAll();
    } catch (err) {
      addToast('Erreur : ' + err.message, 'error');
    } finally {
      setResolving(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">⚠ Contestations</h1>
          <p className="page-sub">
            {contestees.length} contestation(s) en attente de traitement
          </p>
        </div>
      </div>

      {contestees.length === 0 ? (
        <div style={{ textAlign:'center', padding:'48px 24px', color:'#888' }}>
          <div style={{ fontSize:40, marginBottom:12 }}>✅</div>
          <div style={{ fontWeight:600, color:'#1b5e20', fontSize:16 }}>
            Aucune contestation en attente
          </div>
          <div style={{ fontSize:13, marginTop:6, color:'#888' }}>
            Toutes les heures ont été validées par les enseignants.
          </div>
        </div>
      ) : (
        <>
          <div className="alert alert-warn">
            ⚠ Ces séances ont été contestées par les enseignants. Vérifiez et résolvez chaque contestation.
          </div>

          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Enseignant</th>
                    <th>Séance contestée</th>
                    <th>Matière</th>
                    <th>Motif de contestation</th>
                    <th>Date contestation</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {contestees.map(h => {
                    const ens = getEns(h.enseignant_id);
                    const mat = getMat(h.matiere_id);
                    return (
                      <tr key={h.id} style={{ background: '#fff8f0' }}>
                        <td>
                          <div className="fw-500">
                            {ens ? `${ens.prenom} ${ens.nom}` : '—'}
                          </div>
                          {ens?.identifiant && (
                            <code style={{ fontSize:11, background:'#e8f0fb',
                              color:'#1565C0', padding:'1px 5px', borderRadius:4 }}>
                              {ens.identifiant}
                            </code>
                          )}
                        </td>
                        <td>
                          <div>{h.date || h.date_cours}</div>
                          <div className="flex gap-2 mt-1">
                            <Badge type={h.type||h.type_heure==='CM'?'green':
                              h.type||h.type_heure==='TD'?'blue':'warn'}>
                              {h.type||h.type_heure}
                            </Badge>
                            <span className="text-muted">{h.duree}h</span>
                            {h.salle && <span className="text-muted">— {h.salle}</span>}
                          </div>
                        </td>
                        <td>
                          <div className="fw-500">{mat?.intitule || '—'}</div>
                          {mat && <Badge type="blue">{mat.niveau}</Badge>}
                        </td>
                        <td style={{ maxWidth:280 }}>
                          <div style={{
                            background: '#fff3e0', border: '1px solid #ffcc80',
                            borderRadius: 6, padding: '8px 10px',
                            fontSize: 12.5, color: '#e65100', lineHeight: 1.5,
                          }}>
                            "{h.motif_contestation || '(aucun motif saisi)'}"
                          </div>
                        </td>
                        <td className="td-mono td-muted" style={{ fontSize:11.5 }}>
                          {h.conteste_le ? new Date(h.conteste_le).toLocaleDateString('fr-CI') : '—'}
                        </td>
                        <td>
                          <button
                            className="btn btn-sm"
                            style={{ background:'#1565C0', color:'#fff', borderColor:'#1565C0' }}
                            onClick={() => resoudre(h)}
                            disabled={resolving === h.id}
                          >
                            {resolving === h.id ? '⏳' : '✓ Résoudre'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
