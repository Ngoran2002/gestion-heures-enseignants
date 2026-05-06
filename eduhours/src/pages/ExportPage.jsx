import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { exportCSV, exportJSON, importJSON } from '../utils/calculs';
import { printFiche, printPaiements } from '../utils/exportPDF';
import ConfirmDialog from '../components/ConfirmDialog';

export default function ExportPage() {
  const { data, setData, calcStats, addToast } = useApp();

  const [confirmRestore, setConfirmRestore] = useState(false);

  // ── Export enseignants CSV
  const exportEnseignants = () => {
    const cols = [
      { label: 'Nom',            key: 'nom' },
      { label: 'Prénom',         key: 'prenom' },
      { label: 'Grade',          key: 'grade' },
      { label: 'Statut',         key: 'statut' },
      { label: 'Département',    key: 'departement' },
      { label: 'Email',          key: 'email' },
      { label: 'Taux (FCFA)',    key: 'taux' },
      { label: 'H. CM',          key: e => calcStats(e.id).cm },
      { label: 'H. TD',          key: e => calcStats(e.id).td },
      { label: 'H. TP',          key: e => calcStats(e.id).tp },
      { label: 'Total heures',   key: e => calcStats(e.id).totH },
      { label: 'H. Compl.',      key: e => calcStats(e.id).hCompl.toFixed(1) },
      { label: 'Montant (FCFA)', key: e => calcStats(e.id).montant },
    ];
    exportCSV(data.enseignants, cols, `enseignants_${data.annee}.csv`);
    addToast('Export enseignants téléchargé', 'success');
  };

  // ── Export heures CSV
  const exportHeures = () => {
    const getEns = id => data.enseignants.find(e => e.id === id);
    const getMat = id => data.matieres.find(m => m.id === id);
    const cols = [
      { label: 'Date',         key: 'date' },
      { label: 'Enseignant',   key: h => { const e = getEns(h.enseignant_id); return e ? `${e.prenom} ${e.nom}` : ''; } },
      { label: 'Département',  key: h => getEns(h.enseignant_id)?.departement || '' },
      { label: 'Matière',      key: h => getMat(h.matiere_id)?.intitule || '' },
      { label: 'Niveau',       key: h => getMat(h.matiere_id)?.niveau || '' },
      { label: 'Type',         key: 'type' },
      { label: 'Durée (h)',    key: 'duree' },
      { label: 'Salle',        key: 'salle' },
      { label: 'Observations', key: 'obs' },
    ];
    exportCSV(
      [...data.heures].sort((a, b) => b.date.localeCompare(a.date)),
      cols,
      `heures_${data.annee}.csv`
    );
    addToast('Export heures téléchargé', 'success');
  };

  // ── Export paiements CSV
  const exportPaiementsCSV = () => {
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
    exportCSV(data.enseignants, cols, `paiements_${data.annee}.csv`);
    addToast('État de paiement téléchargé', 'success');
  };

  // ── Export matières CSV
  const exportMatieres = () => {
    const cols = [
      { label: 'Intitulé',    key: 'intitule' },
      { label: 'Filière',     key: 'filiere' },
      { label: 'Niveau',      key: 'niveau' },
      { label: 'V.H prévu',   key: 'vh_prevu' },
      { label: 'V.H réalisé', key: m => data.heures.filter(h => h.matiere_id === m.id).reduce((s, h) => s + h.duree, 0) },
    ];
    exportCSV(data.matieres, cols, `matieres_${data.annee}.csv`);
    addToast('Export matières téléchargé', 'success');
  };

  // ── Sauvegarde complète JSON
  const exportSauvegarde = () => {
    exportJSON(data, `eduhours_sauvegarde_${data.annee}_${Date.now()}.json`);
    addToast('Sauvegarde JSON téléchargée', 'success');
  };

  // ── Restaurer depuis JSON (après confirmation)
  const doRestore = () => {
    setConfirmRestore(false);
    importJSON(parsed => {
      if (parsed && parsed.enseignants && parsed.heures && parsed.matieres) {
        setData(parsed);
        addToast('Données restaurées avec succès !', 'success');
      } else {
        addToast('Fichier invalide : structure non reconnue.', 'error');
      }
    });
  };

  // ── Impression fiche individuelle
  const imprimerFiche = (ens) => {
    const s = calcStats(ens.id);
    printFiche(ens, s, data.heures, data.matieres, data);
  };

  // ── Impression état global de paiement
  const imprimerEtatGlobal = () => {
    printPaiements(data.enseignants, data.heures, data);
  };

  const totalBudget = data.enseignants.reduce((s, e) => s + calcStats(e.id).montant, 0);

  const exportItems = [
    { label: 'Enseignants + statistiques', desc: `${data.enseignants.length} enseignants avec heures et montants`, fn: exportEnseignants, icon: '👤' },
    { label: 'Toutes les heures effectuées', desc: `${data.heures.length} séances enregistrées`, fn: exportHeures, icon: '⏱' },
    { label: 'États de paiement', desc: `Budget total : ${totalBudget.toLocaleString()} FCFA`, fn: exportPaiementsCSV, icon: '💳' },
    { label: 'Matières & volume horaire', desc: `${data.matieres.length} matières`, fn: exportMatieres, icon: '📚' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Exports & Impressions</h1>
          <p className="page-sub">Télécharger les données ou imprimer les états</p>
        </div>
      </div>

      {/* Exports CSV */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">📊 Exports CSV (Excel / LibreOffice)</span>
        </div>
        <div className="card-body">
          <p style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 16 }}>
            Les fichiers CSV s'ouvrent directement dans Excel ou LibreOffice Calc (UTF-8 BOM).
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {exportItems.map(item => (
              <div key={item.label} style={{
                border: '1px solid var(--border)',
                borderRadius: 8,
                padding: '14px 16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
              }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: 13.5 }}>{item.icon} {item.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 3 }}>{item.desc}</div>
                </div>
                <button className="btn btn-sm btn-primary" onClick={item.fn} style={{ whiteSpace: 'nowrap' }}>
                  ↓ CSV
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Impression fiches individuelles */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">🖨 Impression des fiches individuelles</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Enseignant</th>
                <th>Grade</th>
                <th>Statut</th>
                <th>Total H.</th>
                <th>H. Compl.</th>
                <th>Montant</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.enseignants.map(e => {
                const s = calcStats(e.id);
                return (
                  <tr key={e.id}>
                    <td>
                      <div className="fw-500">{e.prenom} {e.nom}</div>
                      <div className="td-sub">{e.departement}</div>
                    </td>
                    <td>{e.grade}</td>
                    <td>{e.statut}</td>
                    <td className="td-mono fw-600">{s.totH}h</td>
                    <td>
                      {s.hCompl > 0
                        ? <span style={{ color: 'var(--warn)', fontFamily: 'var(--mono)', fontSize: 12.5 }}>+{s.hCompl.toFixed(1)}h</span>
                        : <span className="text-muted">—</span>
                      }
                    </td>
                    <td className="td-mono fw-500" style={{ color: 'var(--accent)' }}>
                      {s.montant.toLocaleString()} F
                    </td>
                    <td>
                      <button className="btn btn-sm" onClick={() => imprimerFiche(e)}>
                        🖨 Fiche PDF
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Impression état global */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">🖨 État global de paiement</span>
        </div>
        <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="fw-500">Tableau récapitulatif de tous les enseignants</div>
            <div style={{ fontSize: 12.5, color: 'var(--text3)', marginTop: 3 }}>
              Budget total : <strong style={{ color: 'var(--accent)' }}>{totalBudget.toLocaleString()} FCFA</strong>
              {' · '}Taux CM {data.taux_cm.toLocaleString()} | TD {data.taux_td.toLocaleString()} | TP {data.taux_tp.toLocaleString()} FCFA/h
            </div>
          </div>
          <button className="btn btn-primary" onClick={imprimerEtatGlobal}>
            🖨 Imprimer PDF
          </button>
        </div>
      </div>

      {/* Sauvegarde & restauration */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">💾 Sauvegarde & Restauration</span>
        </div>
        <div className="card-body">
          <div className="alert alert-info" style={{ marginBottom: 16 }}>
            ℹ Les données sont automatiquement sauvegardées dans le navigateur (localStorage). Utilisez l'export JSON pour une sauvegarde externe portable.
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={exportSauvegarde}>
              ↓ Exporter sauvegarde JSON complète
            </button>
            <button className="btn" onClick={() => setConfirmRestore(true)}>
              ↑ Restaurer depuis un fichier JSON
            </button>
          </div>
        </div>
      </div>

      {/* Dialog confirmation restauration */}
      <ConfirmDialog
        open={confirmRestore}
        title="Restaurer les données ?"
        message="Les données actuelles seront entièrement remplacées par celles du fichier JSON. Cette action est irréversible. Continuez ?"
        confirmLabel="Oui, restaurer"
        danger
        onConfirm={doRestore}
        onCancel={() => setConfirmRestore(false)}
      />
    </div>
  );
}
