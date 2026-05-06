import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { enseignantsAPI } from '../api/api';
import Badge         from '../components/Badge';
import Modal         from '../components/Modal';
import EmptyState    from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import { getQuotaParGrade } from '../utils/calculs';

const GRADES = ['Assistant', 'Maître-Assistant', 'Professeur', 'Autres'];
const DEPTS  = [
  'Informatique', 'Mathématiques', 'Physique', 'Chimie', 'Biologie',
  'Lettres', 'Économie', 'Droit', 'Sciences de Gestion',
];

function validate(form, isNew) {
  const e = {};
  if (!form.nom?.trim())          e.nom          = 'Le nom est requis';
  if (!form.prenom?.trim())       e.prenom       = 'Le prénom est requis';
  if (!form.email?.trim())        e.email        = "L'email est requis";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
                                  e.email        = 'Email invalide';
  if (!form.taux || Number(form.taux) <= 0) e.taux = 'Taux invalide';
  if (isNew) {
    if (!form.identifiant?.trim()) e.identifiant = "L'identifiant est requis";
    else if (form.identifiant.length < 4) e.identifiant = 'Minimum 4 caractères';
    else if (/\s/.test(form.identifiant)) e.identifiant = 'Pas d\'espace autorisé';
    if (!form.mot_de_passe?.trim())    e.mot_de_passe = 'Le mot de passe est requis';
    else if (form.mot_de_passe.length < 4) e.mot_de_passe = 'Minimum 4 caractères';
    if (form.mot_de_passe !== form.confirm_pwd) e.confirm_pwd = 'Les mots de passe ne correspondent pas';
  }
  return e;
}

export default function EnseignantsPage() {
  const { session, calcStats, addToast, loadAll, enseignants } = useApp();

  const [modal,    setModal]    = useState(null);
  const [form,     setForm]     = useState({});
  const [errors,   setErrors]   = useState({});
  const [search,   setSearch]   = useState('');
  const [filter,   setFilter]   = useState('Tous');
  const [saving,   setSaving]   = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [showPwd,  setShowPwd]  = useState(false);
  const [showCPwd, setShowCPwd] = useState(false);

  const canEdit  = session?.role === 'admin' || session?.role === 'rh';
  const allDepts = [...new Set(enseignants.map(e => e.departement))];

  const filtered = enseignants.filter(e => {
    const q = search.toLowerCase();
    return (e.nom + e.prenom + e.departement + (e.identifiant || ''))
      .toLowerCase().includes(q)
      && (filter === 'Tous' || e.statut === filter || e.departement === filter);
  });

  const openAdd = () => {
    setForm({
      nom: '', prenom: '', grade: 'Assistant', statut: 'Permanent',
      departement: 'Informatique', email: '', taux: 2500,
      identifiant: '', mot_de_passe: '', confirm_pwd: '',
    });
    setErrors({});
    setShowPwd(false);
    setShowCPwd(false);
    setModal('add');
  };

  const openEdit = (e) => {
    setForm({ ...e, mot_de_passe: '', confirm_pwd: '' });
    setErrors({});
    setModal('edit');
  };

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    if (errors[k]) setErrors(e => ({ ...e, [k]: null }));
  };

  const save = async () => {
    const isNew = modal === 'add';
    const errs  = validate(form, isNew);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSaving(true);
    try {
      if (isNew) {
        await enseignantsAPI.create({
          nom:          form.nom,
          prenom:       form.prenom,
          email:        form.email,
          grade:        form.grade,
          statut:       form.statut,
          departement:  form.departement,
          taux:         Number(form.taux),
          identifiant:  form.identifiant.trim(),
          mot_de_passe: form.mot_de_passe,
        });
        addToast(`${form.prenom} ${form.nom} ajouté — ID : ${form.identifiant}`, 'success');
      } else {
        await enseignantsAPI.update(form.id, {
          nom:         form.nom,
          prenom:      form.prenom,
          email:       form.email,
          grade:       form.grade,
          statut:      form.statut,
          departement: form.departement,
          taux:        Number(form.taux),
        });
        addToast(`${form.prenom} ${form.nom} modifié`, 'success');
      }
      await loadAll();
      setModal(null);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await enseignantsAPI.remove(toDelete.id);
      addToast(`${toDelete.prenom} ${toDelete.nom} supprimé`, 'warn');
      await loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
    setToDelete(null);
  };

  // Champ de formulaire réutilisable
  const Field = ({ label, name, type = 'text', placeholder = '', children, hint }) => (
    <div className="form-field">
      <label className="form-label">{label}</label>
      {children || (
        <input
          className="input"
          type={type}
          placeholder={placeholder}
          value={form[name] || ''}
          onChange={e => set(name, e.target.value)}
          style={errors[name] ? { borderColor: 'var(--danger)' } : {}}
        />
      )}
      {errors[name] && (
        <span style={{ fontSize: 11.5, color: 'var(--danger)' }}>⚠ {errors[name]}</span>
      )}
      {hint && !errors[name] && (
        <span className="form-hint">{hint}</span>
      )}
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Enseignants</h1>
          <p className="page-sub">{enseignants.length} enregistrés</p>
        </div>
        {canEdit && (
          <button className="btn btn-primary" onClick={openAdd}>
            + Ajouter un enseignant
          </button>
        )}
      </div>

      {/* Filtres */}
      <div className="flex gap-2 mb-3">
        <input
          className="input"
          style={{ maxWidth: 280 }}
          placeholder="Nom, identifiant, département…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="input w-auto" value={filter} onChange={e => setFilter(e.target.value)}>
          <option>Tous</option>
          <option>Permanent</option>
          <option>Vacataire</option>
          {allDepts.map(d => <option key={d}>{d}</option>)}
        </select>
        {(search || filter !== 'Tous') && (
          <button className="btn btn-sm" onClick={() => { setSearch(''); setFilter('Tous'); }}>✕ Effacer</button>
        )}
      </div>

      {/* Tableau */}
      <div className="card">
        {filtered.length === 0 ? (
          <EmptyState icon="👤" title="Aucun enseignant"
            description="Ajoutez votre premier enseignant."
            action={canEdit ? '+ Ajouter' : null}
            onAction={openAdd}
          />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Enseignant</th>
                  <th>Identifiant</th>
                  <th>Grade</th>
                  <th>Statut</th>
                  <th>Département</th>
                  <th>Quota</th>
                  <th>H. effectuées</th>
                  {canEdit && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map(e => {
                  const s    = calcStats(e.id);
                  const over = s.hCompl > 0;
                  return (
                    <tr key={e.id}>
                      <td>
                        <div className="fw-500">{e.prenom} {e.nom}</div>
                        <div className="td-sub">{e.email}</div>
                      </td>
                      <td>
                        <code style={{
                          background: '#e8f0fb', color: '#1565C0',
                          padding: '3px 10px', borderRadius: 6,
                          fontSize: 12, fontWeight: 700, letterSpacing: .3,
                        }}>
                          {e.identifiant || '—'}
                        </code>
                      </td>
                      <td>{e.grade}</td>
                      <td>
                        <Badge type={e.statut === 'Permanent' ? 'green' : 'gray'}>
                          {e.statut}
                        </Badge>
                      </td>
                      <td>{e.departement}</td>
                      <td><Badge type="blue">{getQuotaParGrade(e.grade)}h/an</Badge></td>
                      <td>
                        <strong>{s.totH}h</strong>
                        {over && (
                          <span style={{ marginLeft: 6 }}>
                            <Badge type="warn">+{s.hCompl.toFixed(1)}h</Badge>
                          </span>
                        )}
                      </td>
                      {canEdit && (
                        <td>
                          <div className="flex gap-2">
                            <button className="btn btn-sm" onClick={() => openEdit(e)}>
                              Modifier
                            </button>
                            <button className="btn btn-sm btn-danger" onClick={() => setToDelete(e)}>
                              Suppr.
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Modal Ajout ── */}
      {modal === 'add' && (
        <Modal
          title="Nouvel enseignant"
          onClose={() => setModal(null)}
          onSubmit={save}
          submitLabel={saving ? 'Création…' : 'Créer l\'enseignant'}
          wide
        >
          {/* Section infos personnelles */}
          <div style={{
            background: '#f0f5ff', borderRadius: 10, padding: '16px',
            marginBottom: 18, border: '1px solid #d0dff7',
          }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#1565C0',
              marginBottom: 14, textTransform: 'uppercase', letterSpacing: .6 }}>
              👤 Informations personnelles
            </div>
            <div className="form-grid mb-3">
              <Field label="Nom *" name="nom" placeholder="Ex : Kouassi" />
              <Field label="Prénom *" name="prenom" placeholder="Ex : Adjoua" />
              <Field label="Grade">
                <select className="input" value={form.grade || 'Assistant'}
                  onChange={e => set('grade', e.target.value)}>
                  {GRADES.map(g => <option key={g}>{g}</option>)}
                </select>
                {form.grade && (
                  <span className="form-hint">
                    Quota : <strong>{getQuotaParGrade(form.grade)}h/an</strong>
                  </span>
                )}
              </Field>
              <Field label="Statut">
                <select className="input" value={form.statut || 'Permanent'}
                  onChange={e => set('statut', e.target.value)}>
                  <option>Permanent</option>
                  <option>Vacataire</option>
                </select>
              </Field>
              <Field label="Département">
                <select className="input" value={form.departement || ''}
                  onChange={e => set('departement', e.target.value)}>
                  {DEPTS.map(d => <option key={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Taux horaire (FCFA) *" name="taux" type="number"
                placeholder="Ex : 3500" />
            </div>
            <Field label="Email institutionnel *" name="email" type="email"
              placeholder="Ex : nom.prenom@univ.ci" />
          </div>

          {/* Section identifiants de connexion */}
          <div style={{
            background: '#e8f0fb', borderRadius: 10, padding: '16px',
            border: '2px solid #1565C0',
          }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#1565C0',
              marginBottom: 6, textTransform: 'uppercase', letterSpacing: .6 }}>
              🔑 Identifiants de connexion
            </div>
            <div style={{ fontSize: 12, color: '#555', marginBottom: 14 }}>
              Choisissez l'identifiant et le mot de passe que l'enseignant utilisera pour se connecter.
            </div>

            <div className="form-grid mb-3">
              <Field
                label="Identifiant de connexion *"
                name="identifiant"
                placeholder="Ex : ENS_KOUADJ ou kouassi25"
                hint="Sans espace. L'enseignant l'utilisera pour se connecter."
              />
            </div>

            <div className="form-grid">
              {/* Mot de passe */}
              <div className="form-field">
                <label className="form-label">Mot de passe *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    className="input"
                    type={showPwd ? 'text' : 'password'}
                    placeholder="Choisir un mot de passe"
                    value={form.mot_de_passe || ''}
                    onChange={e => set('mot_de_passe', e.target.value)}
                    style={{
                      ...(errors.mot_de_passe ? { borderColor: 'var(--danger)' } : {}),
                      paddingRight: 36,
                    }}
                  />
                  <button onClick={() => setShowPwd(!showPwd)} type="button" style={{
                    position: 'absolute', right: 8, top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', fontSize: 15,
                  }}>
                    {showPwd ? '🙈' : '👁'}
                  </button>
                </div>
                {errors.mot_de_passe && (
                  <span style={{ fontSize: 11.5, color: 'var(--danger)' }}>⚠ {errors.mot_de_passe}</span>
                )}
                <span className="form-hint">Minimum 4 caractères.</span>
              </div>

              {/* Confirmer mot de passe */}
              <div className="form-field">
                <label className="form-label">Confirmer le mot de passe *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    className="input"
                    type={showCPwd ? 'text' : 'password'}
                    placeholder="Répéter le mot de passe"
                    value={form.confirm_pwd || ''}
                    onChange={e => set('confirm_pwd', e.target.value)}
                    style={{
                      ...(errors.confirm_pwd ? { borderColor: 'var(--danger)' } : {}),
                      paddingRight: 36,
                    }}
                  />
                  <button onClick={() => setShowCPwd(!showCPwd)} type="button" style={{
                    position: 'absolute', right: 8, top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', fontSize: 15,
                  }}>
                    {showCPwd ? '🙈' : '👁'}
                  </button>
                </div>
                {errors.confirm_pwd && (
                  <span style={{ fontSize: 11.5, color: 'var(--danger)' }}>⚠ {errors.confirm_pwd}</span>
                )}
              </div>
            </div>

            {/* Aperçu identifiant */}
            {form.identifiant && form.mot_de_passe && form.mot_de_passe === form.confirm_pwd && (
              <div style={{
                marginTop: 14, background: '#fff', borderRadius: 8,
                padding: '12px 14px', border: '1px solid #bbcde8',
              }}>
                <div style={{ fontSize: 11, color: '#888', marginBottom: 6, fontWeight: 600 }}>
                  ✅ Récapitulatif des accès à communiquer à l'enseignant :
                </div>
                <div style={{ fontSize: 13, display: 'flex', gap: 16 }}>
                  <div>
                    <span style={{ color: '#888' }}>Identifiant : </span>
                    <code style={{ background: '#e8f0fb', color: '#1565C0',
                      padding: '2px 8px', borderRadius: 4, fontWeight: 700 }}>
                      {form.identifiant}
                    </code>
                  </div>
                  <div>
                    <span style={{ color: '#888' }}>Mot de passe : </span>
                    <code style={{ background: '#e8f0fb', color: '#1565C0',
                      padding: '2px 8px', borderRadius: 4, fontWeight: 700 }}>
                      {form.mot_de_passe}
                    </code>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* ── Modal Édition ── */}
      {modal === 'edit' && (
        <Modal
          title={`Modifier — ${form.prenom} ${form.nom}`}
          onClose={() => setModal(null)}
          onSubmit={save}
          submitLabel={saving ? 'Enregistrement…' : 'Enregistrer'}
        >
          <div className="form-grid mb-3">
            {[['nom', 'Nom *'], ['prenom', 'Prénom *']].map(([k, l]) => (
              <div key={k} className="form-field">
                <label className="form-label">{l}</label>
                <input className="input" value={form[k] || ''}
                  onChange={e => set(k, e.target.value)}
                  style={errors[k] ? { borderColor: 'var(--danger)' } : {}} />
                {errors[k] && <span style={{ fontSize: 11.5, color: 'var(--danger)' }}>⚠ {errors[k]}</span>}
              </div>
            ))}
            <div className="form-field">
              <label className="form-label">Grade</label>
              <select className="input" value={form.grade || ''} onChange={e => set('grade', e.target.value)}>
                {GRADES.map(g => <option key={g}>{g}</option>)}
              </select>
              {form.grade && <span className="form-hint">Quota : {getQuotaParGrade(form.grade)}h/an</span>}
            </div>
            <div className="form-field">
              <label className="form-label">Statut</label>
              <select className="input" value={form.statut || ''} onChange={e => set('statut', e.target.value)}>
                <option>Permanent</option><option>Vacataire</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Département</label>
              <select className="input" value={form.departement || ''} onChange={e => set('departement', e.target.value)}>
                {DEPTS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Taux (FCFA)</label>
              <input className="input" type="number" value={form.taux || ''}
                onChange={e => set('taux', e.target.value)} />
            </div>
          </div>

          <div className="form-field mb-3">
            <label className="form-label">Email</label>
            <input className="input" type="email" value={form.email || ''}
              onChange={e => set('email', e.target.value)} />
          </div>

          {/* Identifiant en lecture seule */}
          {form.identifiant && (
            <div style={{
              background: '#f0f5ff', borderRadius: 8, padding: '10px 14px',
              border: '1px solid #d0dff7', fontSize: 13,
            }}>
              🔑 Identifiant de connexion :
              <code style={{ marginLeft: 8, background: '#e8f0fb', color: '#1565C0',
                padding: '2px 10px', borderRadius: 5, fontWeight: 700 }}>
                {form.identifiant}
              </code>
              <div style={{ fontSize: 11, color: '#888', marginTop: 4 }}>
                L'identifiant ne peut pas être modifié après création.
              </div>
            </div>
          )}
        </Modal>
      )}

      {/* Dialog suppression */}
      <ConfirmDialog
        open={!!toDelete}
        title="Supprimer l'enseignant ?"
        message={toDelete
          ? `Supprimer ${toDelete.prenom} ${toDelete.nom} (${toDelete.identifiant}) ? Cette action est irréversible.`
          : ''}
        confirmLabel="Oui, supprimer"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
