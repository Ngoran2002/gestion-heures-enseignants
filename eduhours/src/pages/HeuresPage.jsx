import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { heuresAPI } from '../api/api';
import Badge         from '../components/Badge';
import Modal         from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const TYPE_BADGE = { CM:'green', TD:'blue', TP:'warn' };

export default function HeuresPage() {
  const { session, enseignants, matieres, heures, addToast, loadAll } = useApp();

  const [modal,    setModal]    = useState(false);
  const [form,     setForm]     = useState({});
  const [filtEns,  setFiltEns]  = useState('Tous');
  const [saving,   setSaving]   = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const canEdit = session?.role === 'admin' || session?.role === 'rh';

  const getEns = id => enseignants.find(e => e.id === Number(id));
  const getMat = id => matieres.find(m => m.id === Number(id));

  const filtered = [...heures]
    .filter(h => filtEns === 'Tous' || h.enseignant_id === Number(filtEns))
    .sort((a, b) => (b.date||'').localeCompare(a.date||''));

  const openAdd = () => {
    setForm({ enseignant_id: enseignants[0]?.id, matiere_id: matieres[0]?.id,
      date_cours: new Date().toISOString().split('T')[0], type_heure:'CM', duree:2, salle:'', observations:'' });
    setModal(true);
  };

  const save = async () => {
    if (!form.enseignant_id || !form.matiere_id || !form.date_cours) return;
    setSaving(true);
    try {
      await heuresAPI.create({ ...form, duree: Number(form.duree), annee_id: 1 });
      addToast(`${form.duree}h de ${form.type_heure} enregistrées`, 'success');
      await loadAll();
      setModal(false);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await heuresAPI.remove(toDelete.id);
      addToast('Séance supprimée', 'warn');
      await loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
    setToDelete(null);
  };

  const set = (k, v) => setForm(f => ({...f, [k]: v}));

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Heures effectuées</h1><p className="page-sub">{filtered.length} séance(s)</p></div>
        {canEdit && <button className="btn btn-primary" onClick={openAdd}>+ Saisir des heures</button>}
      </div>

      <div className="mb-3">
        <select className="input w-auto min-w-200" value={filtEns} onChange={e=>setFiltEns(e.target.value)}>
          <option value="Tous">Tous les enseignants</option>
          {enseignants.map(e=><option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>)}
        </select>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Enseignant</th><th>Matière</th><th>Type</th><th>Durée</th><th>Salle</th>{canEdit&&<th>Actions</th>}</tr></thead>
            <tbody>
              {filtered.map(h => {
                const ens = getEns(h.enseignant_id);
                const mat = getMat(h.matiere_id);
                return (
                  <tr key={h.id}>
                    <td className="td-mono td-muted">{h.date || h.date_cours}</td>
                    <td>{ens ? `${ens.prenom} ${ens.nom}` : '—'}</td>
                    <td>{mat?.intitule || '—'}</td>
                    <td><Badge type={TYPE_BADGE[h.type||h.type_heure]||'gray'}>{h.type||h.type_heure}</Badge></td>
                    <td className="fw-600">{h.duree}h</td>
                    <td className="td-muted">{h.salle || '—'}</td>
                    {canEdit&&<td><button className="btn btn-sm btn-danger" onClick={()=>setToDelete(h)}>Suppr.</button></td>}
                  </tr>
                );
              })}
              {filtered.length===0 && <tr><td colSpan={7} style={{textAlign:'center',padding:24,color:'var(--text3)'}}>Aucune heure enregistrée</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal title="Saisir des heures" onClose={()=>setModal(false)} onSubmit={save} submitLabel={saving?'Enregistrement…':'Enregistrer'}>
          <div className="form-grid mb-3">
            <div className="form-field"><label className="form-label">Enseignant *</label>
              <select className="input" value={form.enseignant_id||''} onChange={e=>set('enseignant_id',Number(e.target.value))}>
                {enseignants.map(e=><option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>)}</select></div>
            <div className="form-field"><label className="form-label">Matière *</label>
              <select className="input" value={form.matiere_id||''} onChange={e=>set('matiere_id',Number(e.target.value))}>
                {matieres.map(m=><option key={m.id} value={m.id}>{m.intitule} ({m.niveau})</option>)}</select></div>
            <div className="form-field"><label className="form-label">Date *</label>
              <input className="input" type="date" value={form.date_cours||''} onChange={e=>set('date_cours',e.target.value)}/></div>
            <div className="form-field"><label className="form-label">Type</label>
              <select className="input" value={form.type_heure||'CM'} onChange={e=>set('type_heure',e.target.value)}>
                <option value="CM">CM — Cours Magistral</option>
                <option value="TD">TD — Travaux Dirigés</option>
                <option value="TP">TP — Travaux Pratiques</option>
              </select></div>
            <div className="form-field"><label className="form-label">Durée (h)</label>
              <input className="input" type="number" step="0.5" min="0.5" max="12" value={form.duree||2} onChange={e=>set('duree',e.target.value)}/></div>
            <div className="form-field"><label className="form-label">Salle</label>
              <input className="input" value={form.salle||''} placeholder="Amphi A…" onChange={e=>set('salle',e.target.value)}/></div>
          </div>
          <div className="form-field"><label className="form-label">Observations</label>
            <textarea className="input" rows={2} value={form.observations||''} onChange={e=>set('observations',e.target.value)}/></div>
        </Modal>
      )}

      <ConfirmDialog open={!!toDelete} title="Supprimer cette séance ?"
        message={toDelete?`Séance du ${toDelete.date||toDelete.date_cours} — ${toDelete.type||toDelete.type_heure} (${toDelete.duree}h)`:''}
        confirmLabel="Oui, supprimer" danger onConfirm={confirmDelete} onCancel={()=>setToDelete(null)}/>
    </div>
  );
}
