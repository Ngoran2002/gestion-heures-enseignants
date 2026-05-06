import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Badge from '../components/Badge';

const PAGE_SIZE = 15;

const ROLE_TYPE  = { Admin: 'blue', RH: 'green', Enseignant: 'gray' };
const ROLE_ICONS = { Admin: '⚙️', RH: '👥', Enseignant: '🎓' };

export default function LogsPage() {
  const { data, addLog } = useApp();

  const [search,   setSearch]   = useState('');
  const [filtUser, setFiltUser] = useState('Tous');
  const [page,     setPage]     = useState(1);

  const users = [...new Set(data.logs.map(l => l.user))];

  const filtered = data.logs.filter(l => {
    const q = search.toLowerCase();
    const matchSearch = l.action.toLowerCase().includes(q) || l.date.includes(q);
    const matchUser   = filtUser === 'Tous' || l.user === filtUser;
    return matchSearch && matchUser;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSearch = (val) => { setSearch(val); setPage(1); };
  const handleFilter = (val) => { setFiltUser(val); setPage(1); };

  const clearLogs = () => {
    // Ajouter un log de nettoyage avant de vider
    const now = new Date().toLocaleString('fr-CI');
    // On garde uniquement ce log de purge
    const purgeLog = { id: Date.now(), user: 'Admin', action: 'Purge du journal d\'activité', date: now };
    // setData n'est pas disponible ici — on utilise addLog puis on tronque via le contexte
    // Simple approche : on log la purge
    addLog('Admin', 'Journal purgé manuellement');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Journal d'activité</h1>
          <p className="page-sub">
            {filtered.length} entrée(s) sur {data.logs.length} au total
          </p>
        </div>
      </div>

      {/* Filtres */}
      <div className="flex gap-2 mb-3" style={{ flexWrap: 'wrap' }}>
        <input
          className="input"
          style={{ maxWidth: 300 }}
          placeholder="Rechercher dans les actions…"
          value={search}
          onChange={e => handleSearch(e.target.value)}
        />
        <select
          className="input w-auto"
          value={filtUser}
          onChange={e => handleFilter(e.target.value)}
        >
          <option value="Tous">Tous les utilisateurs</option>
          {users.map(u => (
            <option key={u} value={u}>{u}</option>
          ))}
        </select>
        {(search || filtUser !== 'Tous') && (
          <button className="btn btn-sm" onClick={() => { handleSearch(''); handleFilter('Tous'); }}>
            ✕ Effacer
          </button>
        )}
      </div>

      {/* Résumé par utilisateur */}
      {filtUser === 'Tous' && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
          {users.map(u => {
            const count = data.logs.filter(l => l.user === u).length;
            return (
              <div
                key={u}
                onClick={() => handleFilter(u)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 7,
                  border: '1px solid var(--border)',
                  background: 'var(--surface)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 7,
                  fontSize: 13,
                  transition: 'all .14s',
                }}
              >
                <span>{ROLE_ICONS[u] || '👤'}</span>
                <span className="fw-500">{u}</span>
                <Badge type={ROLE_TYPE[u] || 'gray'}>{count}</Badge>
              </div>
            );
          })}
        </div>
      )}

      <div className="card">
        {paginated.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 24px', color: 'var(--text3)' }}>
            <div style={{ fontSize: 28, marginBottom: 10 }}>📋</div>
            <div style={{ fontWeight: 500, color: 'var(--text2)' }}>Aucun résultat</div>
            {search && <div style={{ fontSize: 13, marginTop: 4 }}>Aucune action ne correspond à « {search} »</div>}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th style={{ width: 160 }}>Date / Heure</th>
                  <th style={{ width: 120 }}>Utilisateur</th>
                  <th>Action enregistrée</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map(l => (
                  <tr key={l.id}>
                    <td
                      className="td-mono td-muted"
                      style={{ whiteSpace: 'nowrap', fontSize: 11.5 }}
                    >
                      {l.date}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 13 }}>{ROLE_ICONS[l.user] || '👤'}</span>
                        <Badge type={ROLE_TYPE[l.user] || 'gray'}>{l.user}</Badge>
                      </div>
                    </td>
                    <td style={{ fontSize: 13.5 }}>{l.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 18px',
            borderTop: '1px solid var(--border)',
            fontSize: 13,
          }}>
            <span className="text-muted">
              Page {page} / {totalPages} — {filtered.length} entrée(s)
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                className="btn btn-sm"
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                style={{ opacity: page === 1 ? .4 : 1 }}
              >
                ← Préc.
              </button>
              {/* Numéros de pages (max 5) */}
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                .reduce((acc, p, idx, arr) => {
                  if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, i) =>
                  p === '...'
                    ? <span key={`el-${i}`} style={{ padding: '0 4px', color: 'var(--text3)' }}>…</span>
                    : <button
                        key={p}
                        className="btn btn-sm"
                        style={{
                          background: p === page ? 'var(--accent)' : 'var(--surface)',
                          color:      p === page ? '#fff'         : 'var(--text)',
                          borderColor:p === page ? 'var(--accent)' : 'var(--border2)',
                          minWidth: 32,
                        }}
                        onClick={() => setPage(p)}
                      >
                        {p}
                      </button>
                )
              }
              <button
                className="btn btn-sm"
                disabled={page === totalPages}
                onClick={() => setPage(p => p + 1)}
                style={{ opacity: page === totalPages ? .4 : 1 }}
              >
                Suiv. →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Légende */}
      <div style={{
        padding: '10px 14px',
        background: 'var(--surface2)',
        borderRadius: 8,
        fontSize: 12,
        color: 'var(--text3)',
      }}>
        ℹ Le journal conserve les 200 dernières actions. Les entrées les plus récentes apparaissent en premier.
      </div>
    </div>
  );
}
