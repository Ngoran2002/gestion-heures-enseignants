import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Badge         from '../components/Badge';
import Modal         from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const ROLES_LABELS = { admin: 'Administrateur', rh: 'Ressources H.', enseignant: 'Enseignant' };
const ROLES_BADGE  = { admin: 'blue', rh: 'green', enseignant: 'gray' };

export default function UtilisateursPage() {
  const { data, setData, addLog } = useApp();

  const [modal,    setModal]    = useState(null);
  const [form,     setForm]     = useState({});
  const [toDelete, setToDelete] = useState(null);

  // Utilisateurs stockés dans data.users (on initialise si absent)
  const users = data.users || [];

  const save = () => {
    if (!form.nom?.trim() || !form.email?.trim()) return;
    const ts = new Date().toLocaleString('fr-CI');
    if (form.id) {
      setData(d => ({
        ...d,
        users: d.users.map(u => u.id === form.id ? { ...form } : u),
      }));
      addLog('Admin', `Modification utilisateur : ${form.nom} (${form.role})`);
    } else {
      const entry = { ...form, id: Date.now() };
      setData(d => ({ ...d, users: [...(d.users || []), entry] }));
      addLog('Admin', `Création compte : ${form.nom} — profil ${form.role}`);
    }
    setModal(null);
  };

  const del = (u) => setToDelete(u);
  const confirmDelete = () => {
    if (!toDelete) return;
    setData(d => ({ ...d, users: d.users.filter(x => x.id !== toDelete.id) }));
    addLog('Admin', `Suppression compte : ${toDelete.nom}`);
    setToDelete(null);
  };

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Utilisateurs</h1>
          <p className="page-sub">{users.length} compte(s) enregistré(s)</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => { setForm({ nom: '', email: '', role: 'rh', enseignant_id: '' }); setModal('add'); }}
        >
          + Créer un compte
        </button>
      </div>

      <div className="alert alert-info">
        ℹ Les comptes définissent les accès à l'application. Seul l'Administrateur peut les gérer.
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email / Identifiant</th>
                <th>Profil</th>
                <th>Lié à l'enseignant</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => {
                const ens = u.enseignant_id
                  ? data.enseignants.find(e => e.id === u.enseignant_id)
                  : null;
                return (
                  <tr key={u.id}>
                    <td className="fw-500">{u.nom}</td>
                    <td className="td-mono td-muted">{u.email}</td>
                    <td><Badge type={ROLES_BADGE[u.role] || 'gray'}>{ROLES_LABELS[u.role] || u.role}</Badge></td>
                    <td>{ens ? `${ens.prenom} ${ens.nom}` : <span className="text-muted">—</span>}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-sm" onClick={() => { setForm({ ...u }); setModal('edit'); }}>
                          Modifier
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => del(u)}>
                          Suppr.
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: 24, color: 'var(--text3)' }}>
                    Aucun compte enregistré.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal
          title={modal === 'add' ? 'Créer un compte utilisateur' : 'Modifier le compte'}
          onClose={() => setModal(null)}
          onSubmit={save}
        >
          <div className="form-grid mb-3">
            <div className="form-field">
              <label className="form-label">Nom complet *</label>
              <input className="input" value={form.nom || ''} onChange={e => set('nom', e.target.value)} />
            </div>
            <div className="form-field">
              <label className="form-label">Email / Identifiant *</label>
              <input className="input" type="email" value={form.email || ''} onChange={e => set('email', e.target.value)} />
            </div>
            <div className="form-field">
              <label className="form-label">Profil / Rôle</label>
              <select className="input" value={form.role || 'rh'} onChange={e => set('role', e.target.value)}>
                <option value="admin">Administrateur</option>
                <option value="rh">Ressources Humaines</option>
                <option value="enseignant">Enseignant</option>
              </select>
            </div>
            {form.role === 'enseignant' && (
              <div className="form-field">
                <label className="form-label">Lier à un enseignant</label>
                <select className="input" value={form.enseignant_id || ''} onChange={e => set('enseignant_id', Number(e.target.value))}>
                  <option value="">— Sélectionner —</option>
                  {data.enseignants.map(e => (
                    <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </Modal>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Supprimer le compte ?"
        message={toDelete ? `Supprimer le compte de ${toDelete.nom} (${toDelete.role}) ? Cette action est irréversible.` : ''}
        confirmLabel="Oui, supprimer"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
