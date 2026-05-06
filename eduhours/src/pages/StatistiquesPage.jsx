import { useApp } from '../context/AppContext';
import Badge from '../components/Badge';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, Legend,
} from 'recharts';

export default function StatistiquesPage() {
  const { data, calcStats } = useApp();

  /* Statistiques mensuelles */
  const moisMap = {};
  data.heures.forEach(h => {
    const mois = h.date.substring(0, 7);
    if (!moisMap[mois]) moisMap[mois] = { mois, CM: 0, TD: 0, TP: 0 };
    moisMap[mois][h.type] = (moisMap[mois][h.type] || 0) + h.duree;
  });
  const mensuel = Object.values(moisMap).sort((a, b) => a.mois.localeCompare(b.mois));

  /* Heures par filière */
  const filieres = [...new Set(data.matieres.map(m => m.filiere))];
  const filiereData = filieres.map(f => {
    const mids = data.matieres.filter(m => m.filiere === f).map(m => m.id);
    const h    = data.heures.filter(h => mids.includes(h.matiere_id)).reduce((s, h) => s + h.duree, 0);
    return { filiere: f, h };
  }).sort((a, b) => b.h - a.h);

  /* Avancement matières */
  const matiereStats = data.matieres.map(m => {
    const real = data.heures.filter(h => h.matiere_id === m.id).reduce((s, h) => s + h.duree, 0);
    return { ...m, real, pct: Math.round((real / m.vh_prevu) * 100) };
  }).sort((a, b) => b.pct - a.pct);

  /* Budget par département */
  const depts = [...new Set(data.enseignants.map(e => e.departement))];
  const budgetDept = depts.map(d => {
    const ens  = data.enseignants.filter(e => e.departement === d);
    const mont = ens.reduce((s, e) => s + calcStats(e.id).montant, 0);
    return { dept: d, montant: mont };
  }).sort((a, b) => b.montant - a.montant);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Statistiques</h1>
          <p className="page-sub">Analyses et indicateurs — Année {data.annee}</p>
        </div>
      </div>

      {/* Évolution mensuelle */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <span className="card-title">Évolution mensuelle des heures effectuées</span>
        </div>
        <div className="card-body" style={{ padding: '18px 8px 10px' }}>
          {mensuel.length === 0
            ? <p className="text-muted">Pas encore de données mensuelles.</p>
            : <ResponsiveContainer width="100%" height={230}>
                <BarChart data={mensuel} margin={{ top: 0, right: 16, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="mois" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="CM" fill="#1d6a4e" radius={[3, 3, 0, 0]} name="CM" />
                  <Bar dataKey="TD" fill="#1a4a7a" radius={[3, 3, 0, 0]} name="TD" />
                  <Bar dataKey="TP" fill="#6b4db8" radius={[3, 3, 0, 0]} name="TP" />
                </BarChart>
              </ResponsiveContainer>
          }
        </div>
      </div>

      {/* Tendance cumulative */}
      {mensuel.length > 1 && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-header">
            <span className="card-title">Courbe de tendance — total heures/mois</span>
          </div>
          <div className="card-body" style={{ padding: '18px 8px 10px' }}>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart
                data={mensuel.map(m => ({ ...m, total: (m.CM || 0) + (m.TD || 0) + (m.TP || 0) }))}
                margin={{ top: 0, right: 16, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="mois" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={v => [`${v}h`, 'Total heures']} />
                <Line
                  type="monotone" dataKey="total" stroke="#1d6a4e"
                  strokeWidth={2.5} dot={{ r: 5, fill: '#1d6a4e' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        {/* Heures par filière */}
        <div className="card">
          <div className="card-header"><span className="card-title">Heures par filière</span></div>
          <div className="card-body" style={{ padding: '18px 8px 10px' }}>
            <ResponsiveContainer width="100%" height={190}>
              <BarChart data={filiereData} margin={{ top: 0, right: 16, left: -10, bottom: 0 }}>
                <XAxis dataKey="filiere" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={v => [`${v}h`, 'Heures']} />
                <Bar dataKey="h" fill="#9b6b00" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Budget par département */}
        <div className="card">
          <div className="card-header"><span className="card-title">Budget par département (FCFA)</span></div>
          <div className="card-body" style={{ padding: '18px 8px 10px' }}>
            <ResponsiveContainer width="100%" height={190}>
              <BarChart data={budgetDept} layout="vertical" margin={{ top: 0, right: 24, left: 80, bottom: 0 }}>
                <XAxis type="number" tick={{ fontSize: 10 }}
                  tickFormatter={v => (v / 1000).toFixed(0) + 'k'} />
                <YAxis type="category" dataKey="dept" tick={{ fontSize: 11 }} width={80} />
                <Tooltip formatter={v => [`${v.toLocaleString()} FCFA`, 'Budget']} />
                <Bar dataKey="montant" fill="#1a4a7a" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tableau avancement matières */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Avancement des volumes horaires par matière</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Matière</th>
                <th>Filière</th>
                <th>Niveau</th>
                <th>V.H prévu</th>
                <th>V.H réalisé</th>
                <th>Avancement</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {matiereStats.map(m => (
                <tr key={m.id}>
                  <td className="fw-500">{m.intitule}</td>
                  <td>{m.filiere}</td>
                  <td><Badge type="blue">{m.niveau}</Badge></td>
                  <td className="td-mono">{m.vh_prevu}h</td>
                  <td className="td-mono fw-600">{m.real}h</td>
                  <td style={{ minWidth: 160 }}>
                    <div className="flex items-center gap-2">
                      <div style={{
                        flex: 1, height: 8,
                        background: 'var(--surface2)',
                        borderRadius: 4, overflow: 'hidden',
                      }}>
                        <div style={{
                          height: '100%',
                          width: `${Math.min(m.pct, 100)}%`,
                          background: m.pct >= 100 ? 'var(--accent)' : m.pct >= 50 ? 'var(--info)' : '#e6a817',
                          borderRadius: 4,
                          transition: 'width .3s',
                        }} />
                      </div>
                      <span className="text-muted" style={{ fontSize: 11, width: 34 }}>
                        {m.pct}%
                      </span>
                    </div>
                  </td>
                  <td>
                    {m.pct >= 100
                      ? <Badge type="green">Terminé</Badge>
                      : m.pct >= 50
                        ? <Badge type="blue">En cours</Badge>
                        : <Badge type="warn">Démarré</Badge>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
