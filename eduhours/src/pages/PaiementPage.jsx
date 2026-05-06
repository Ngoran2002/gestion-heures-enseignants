import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Badge from '../components/Badge';
import { exportCSV, printFiche } from '../utils/calculs';

export default function PaiementPage() {
  const { data, calcStats } = useApp();
  const [selEns, setSelEns] = useState('Tous');

  const list        = selEns === 'Tous' ? data.enseignants : data.enseignants.filter(e => e.id === Number(selEns));
  const totalBudget = data.enseignants.reduce((s, e) => s + calcStats(e.id).montant, 0);
  const nbCompl     = data.enseignants.filter(e => calcStats(e.id).hCompl > 0).length;
  const totalH      = data.heures.reduce((s, h) => s + h.duree, 0);

  const handleExportCSV = () => {
    const cols = [
      { label: 'Enseignant',     key: e => `${e.prenom} ${e.nom}` },
      { label: 'Grade',          key: 'grade' },
      { label: 'Statut',         key: 'statut' },
      { label: 'Département',    key: 'departement' },
      { label: 'H. CM',          key: e => calcStats(e.id).cm },
      { label: 'H. TD',          key: e => calcStats(e.id).td },
      { label: 'H. TP',          key: e => calcStats(e.id).tp },
      { label: 'Total H.',       key: e => calcStats(e.id).totH },
      { label: 'H. Norm.',       key: e => calcStats(e.id).norm || 0 },
      { label: 'H. Compl.',      key: e => calcStats(e.id).hCompl.toFixed(1) },
      { label: 'Montant (FCFA)', key: e => calcStats(e.id).montant },
    ];
    exportCSV(list, cols, `paiements_${data.annee}.csv`);
  };
  const handlePrint = () => window.print();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">États de paiement</h1>
          <p className="page-sub">
            Taux : CM {data.taux_cm.toLocaleString()} | TD {data.taux_td.toLocaleString()} | TP {data.taux_tp.toLocaleString()} FCFA/h
          </p>
        </div>
        <div className="flex gap-2">
          <select className="input w-auto" value={selEns} onChange={e => setSelEns(e.target.value)}>
            <option value="Tous">Tous les enseignants</option>
            {data.enseignants.map(e => <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>)}
          </select>
          <button className="btn" onClick={handleExportCSV}>⬇ CSV</button>
          <button className="btn btn-primary" onClick={handlePrint}>🖨 Imprimer PDF</button>
        </div>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
        <div className="stat-card">
          <div className="stat-label">Budget total</div>
          <div className="stat-value" style={{ fontSize: 20 }}>{totalBudget.toLocaleString()}</div>
          <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>FCFA</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">H. complémentaires</div>
          <div className="stat-value">{nbCompl}</div>
          <div className="stat-detail">
            <Badge type={nbCompl > 0 ? 'warn' : 'green'}>{nbCompl > 0 ? 'enseignants concernés' : 'Aucun dépassement'}</Badge>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total heures</div>
          <div className="stat-value">{totalH}h</div>
          <div className="stat-detail"><Badge type="blue">{data.heures.length} séances</Badge></div>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Enseignant</th>
                <th>Statut</th>
                <th>CM</th>
                <th>TD</th>
                <th>TP</th>
                <th>Total H.</th>
                <th>H. Norm.</th>
                <th>H. Compl.</th>
                <th>Montant total</th>
              </tr>
            </thead>
            <tbody>
              {list.map(e => {
                const s = calcStats(e.id);
                return (
                  <tr key={e.id}>
                    <td>
                      <div className="fw-500">{e.prenom} {e.nom}</div>
                      <div className="td-sub">{e.grade} — {e.departement}</div>
                    </td>
                    <td><Badge type={e.statut === 'Permanent' ? 'green' : 'gray'}>{e.statut}</Badge></td>
                    <td className="td-mono">{s.cm}h</td>
                    <td className="td-mono">{s.td}h</td>
                    <td className="td-mono">{s.tp}h</td>
                    <td className="td-mono fw-600">{s.totH}h</td>
                    <td className="td-mono td-muted">{s.norm > 0 ? `${s.norm}h` : '—'}</td>
                    <td>{s.hCompl > 0 ? <Badge type="warn">{s.hCompl.toFixed(1)}h</Badge> : <span className="text-muted">—</span>}</td>
                    <td style={{ fontWeight: 700, color: 'var(--accent)', fontFamily: 'var(--mono)' }}>
                      {s.montant.toLocaleString()} F
                    </td>
                  </tr>
                );
              })}

              {selEns === 'Tous' && (
                <tr style={{ background: 'var(--accent2)' }}>
                  <td colSpan={8} className="fw-600" style={{ color: 'var(--accent)' }}>Total général</td>
                  <td style={{ fontWeight: 800, fontSize: 15, color: 'var(--accent)', fontFamily: 'var(--mono)' }}>
                    {totalBudget.toLocaleString()} FCFA
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Détail si enseignant sélectionné */}
      {selEns !== 'Tous' && (() => {
        const e = data.enseignants.find(x => x.id === Number(selEns));
        const s = calcStats(Number(selEns));
        return (
          <div className="card">
            <div className="card-header">
              <span className="card-title">Détail du calcul — {e?.prenom} {e?.nom}</span>
            </div>
            <div className="card-body">
              <table style={{ maxWidth: 520 }}>
                <tbody>
                  <tr>
                    <td style={{ color: 'var(--text2)', paddingBottom: 8 }}>CM ({s.cm}h × {data.taux_cm.toLocaleString()} FCFA)</td>
                    <td className="fw-500 td-mono">{(s.cm * data.taux_cm).toLocaleString()} FCFA</td>
                  </tr>
                  <tr>
                    <td style={{ color: 'var(--text2)', paddingBottom: 8 }}>TD ({s.td}h × {data.taux_td.toLocaleString()} FCFA)</td>
                    <td className="fw-500 td-mono">{(s.td * data.taux_td).toLocaleString()} FCFA</td>
                  </tr>
                  <tr>
                    <td style={{ color: 'var(--text2)', paddingBottom: 12 }}>TP ({s.tp}h × {data.taux_tp.toLocaleString()} FCFA)</td>
                    <td className="fw-500 td-mono">{(s.tp * data.taux_tp).toLocaleString()} FCFA</td>
                  </tr>
                  <tr style={{ borderTop: '2px solid var(--border)' }}>
                    <td className="fw-600" style={{ paddingTop: 10 }}>Montant total</td>
                    <td className="fw-700 td-mono" style={{ color: 'var(--accent)', fontSize: 16, paddingTop: 10 }}>
                      {s.montant.toLocaleString()} FCFA
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
