import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { matieresAPI } from '../api/api';
import Badge         from '../components/Badge';
import Modal         from '../components/Modal';
import ProgressBar   from '../components/ProgressBar';
import ConfirmDialog from '../components/ConfirmDialog';

const NIVEAUX = ['L1','L2','L3','M1','M2'];

export default function MatieresPage() {
  const { matieres, heures, addToast, loadAll } = useApp();

  const [modal,    setModal]    = useState(false);
  const [form,     setForm]     = useState({});
  const [saving,   setSaving]   = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const set = (k, v) => setForm(f => ({...f, [k]: v}));

  const save = async () => {
    if (!form.intitule?.trim()) return;
    setSaving(true);
    try {
      if (form.id) {
        await matieresAPI.update(form.id, { ...form, vh_prevu: Number(form.vh_prevu) });
        addToast(`"${form.intitule}" modifiée`, 'success');
      } else {
        await matieresAPI.create({ ...form, vh_prevu: Number(form.vh_prevu), annee_id: 1 });
        addToast(`"${form.intitule}" ajoutée`, 'success');
      }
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
      await matieresAPI.remove(toDelete.id);
      addToast(`"${toDelete.intitule}" supprimée`, 'warn');
      await loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
    setToDelete(null);
  };

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Matières</h1><p className="page-sub">{matieres.length} matières</p></div>
        <button className="btn btn-primary" onClick={()=>{setForm({intitule:'',filiere:'Informatique',niveau:'L1',vh_prevu:30});setModal(true);}}>+ Ajouter</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Intitulé</th><th>Filière</th><th>Niveau</th><th>V.H prévu</th><th>V.H réalisé</th><th>Avancement</th><th>Actions</th></tr></thead>
            <tbody>{matieres.map(m => {
              const real = heures.filter(h => h.matiere_id === m.id).reduce((s,h)=>s+Number(h.duree),0);
              const pct  = (real / m.vh_prevu) * 100;
              return (
                <tr key={m.id}>
                  <td className="fw-500">{m.intitule}</td>
                  <td>{m.filiere}</td>
                  <td><Badge type="blue">{m.niveau}</Badge></td>
                  <td className="td-mono">{m.vh_prevu}h</td>
                  <td className="td-mono fw-600">{real}h</td>
                  <td style={{minWidth:140}}>
                    <div className="flex items-center gap-2">
                      <div style={{flex:1}}><ProgressBar value={real} max={m.vh_prevu} variant={pct>=100?'':'info'} height={7}/></div>
                      <span className="text-muted" style={{fontSize:11,width:34}}>{Math.round(pct)}%</span>
                    </div>
                  </td>
                  <td><div className="flex gap-2">
                    <button className="btn btn-sm" onClick={()=>{setForm({...m});setModal(true);}}>Modifier</button>
                    <button className="btn btn-sm btn-danger" onClick={()=>setToDelete(m)}>Suppr.</button>
                  </div></td>
                </tr>
              );
            })}</tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal title={form.id?'Modifier la matière':'Nouvelle matière'} onClose={()=>setModal(false)} onSubmit={save} submitLabel={saving?'Enregistrement…':'Enregistrer'}>
          <div className="form-field mb-3"><label className="form-label">Intitulé *</label>
            <input className="input" value={form.intitule||''} onChange={e=>set('intitule',e.target.value)}/></div>
          <div className="form-grid">
            <div className="form-field"><label className="form-label">Filière</label>
              <input className="input" value={form.filiere||''} onChange={e=>set('filiere',e.target.value)}/></div>
            <div className="form-field"><label className="form-label">Niveau</label>
              <select className="input" value={form.niveau||'L1'} onChange={e=>set('niveau',e.target.value)}>
                {NIVEAUX.map(n=><option key={n}>{n}</option>)}</select></div>
            <div className="form-field"><label className="form-label">Volume horaire prévu (h)</label>
              <input className="input" type="number" value={form.vh_prevu||''} onChange={e=>set('vh_prevu',e.target.value)}/></div>
          </div>
        </Modal>
      )}

      <ConfirmDialog open={!!toDelete} title="Supprimer la matière ?"
        message={toDelete?`Supprimer "${toDelete.intitule}" ?`:''}
        confirmLabel="Oui, supprimer" danger onConfirm={confirmDelete} onCancel={()=>setToDelete(null)}/>
    </div>
  );
}
