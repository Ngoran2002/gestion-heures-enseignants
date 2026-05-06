import { useState } from 'react';
import { useApp } from '../context/AppContext';
import ConfirmDialog from '../components/ConfirmDialog';

export default function ParametresPage() {
  const { data, setData, addLog, addToast, resetData } = useApp();
  const [form, setForm] = useState({ ...data });
  const [confirmReset, setConfirmReset] = useState(false);
  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const save = () => {
    setData(d => ({ ...d, ...form }));
    addLog('Admin', `Mise à jour paramètres — Année ${form.annee}, CM ${form.taux_cm} FCFA`);
    addToast('Paramètres enregistrés avec succès !', 'success');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Paramètres</h1>
          <p className="page-sub">Configuration générale de l'application</p>
        </div>
      </div>

      {/* Année */}
      <div className="card">
        <div className="card-header"><span className="card-title">Année académique</span></div>
        <div className="card-body">
          <div className="form-field" style={{ maxWidth: 280 }}>
            <label className="form-label">Année en cours</label>
            <input className="input" value={form.annee || ''} placeholder="ex: 2024-2025"
              onChange={e => set('annee', e.target.value)} />
          </div>
        </div>
      </div>

      {/* Taux */}
      <div className="card">
        <div className="card-header"><span className="card-title">Taux horaires (FCFA / heure)</span></div>
        <div className="card-body">
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Taux CM — Cours Magistral</label>
              <input className="input" type="number" value={form.taux_cm || ''}
                onChange={e => set('taux_cm', Number(e.target.value))} />
            </div>
            <div className="form-field">
              <label className="form-label">Taux TD — Travaux Dirigés</label>
              <input className="input" type="number" value={form.taux_td || ''}
                onChange={e => set('taux_td', Number(e.target.value))} />
            </div>
            <div className="form-field">
              <label className="form-label">Taux TP — Travaux Pratiques</label>
              <input className="input" type="number" value={form.taux_tp || ''}
                onChange={e => set('taux_tp', Number(e.target.value))} />
            </div>
            <div className="form-field">
              <label className="form-label">Équivalence : 1h CM = ? h TD</label>
              <input className="input" type="number" step="0.1" value={form.equiv_cm_td || ''}
                onChange={e => set('equiv_cm_td', Number(e.target.value))} />
              <span className="form-hint">Ex : 1.5 signifie 1h CM = 1,5h TD pour le calcul des heures complémentaires.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quotas */}
      <div className="card">
        <div className="card-header"><span className="card-title">Volume horaire contractuel annuel</span></div>
        <div className="card-body">
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Permanents — quota annuel (h)</label>
              <input className="input" type="number" value={form.heures_norm_perm || ''}
                onChange={e => set('heures_norm_perm', Number(e.target.value))} />
              <span className="form-hint">Les heures au-delà de ce seuil sont considérées complémentaires.</span>
            </div>
            <div className="form-field">
              <label className="form-label">Vacataires — minimum annuel (h)</label>
              <input className="input" type="number" value={form.heures_norm_vac || ''}
                onChange={e => set('heures_norm_vac', Number(e.target.value))} />
            </div>
          </div>
        </div>
      </div>

      <div className="flex" style={{ justifyContent: 'flex-end' }}>
        <button className="btn btn-primary" style={{ padding: '9px 28px' }} onClick={save}>
          Enregistrer les paramètres
        </button>
      </div>

      {/* Persistence info */}
      <div className="card" style={{ marginTop: 8 }}>
        <div className="card-header"><span className="card-title">💾 Persistance des données</span></div>
        <div className="card-body">
          <div className="alert alert-info" style={{ marginBottom: 14 }}>
            ℹ Les données sont automatiquement sauvegardées dans le navigateur (localStorage). Elles persistent entre les sessions.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div className="fw-500" style={{ fontSize: 13.5 }}>Réinitialiser les données de démonstration</div>
              <div className="text-muted text-sm">Toutes les données actuelles seront remplacées par les données de démo.</div>
            </div>
            <button
              className="btn btn-danger"
              onClick={() => setConfirmReset(true)}
              style={{ whiteSpace: 'nowrap' }}
            >
              🔄 Réinitialiser
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Réinitialiser les données ?"
        message="Toutes les données actuelles seront remplacées par les données de démonstration. Cette action est irréversible."
        confirmLabel="Oui, réinitialiser"
        danger
        onConfirm={() => { setConfirmReset(false); resetData(); }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
