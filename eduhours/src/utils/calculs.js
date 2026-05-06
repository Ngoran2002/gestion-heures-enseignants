// src/utils/calculs.js

/**
 * Quota annuel selon le grade
 * - Professeur : 150h
 * - Maître-Assistant / Assistant / Autres : 240h
 */
export function getQuotaParGrade(grade) {
  if (grade === 'Professeur') return 150;
  return 240; // Assistant, Maître-Assistant, Autres
}

/**
 * Calcul complet des stats d'un enseignant
 */
export function calcStats(enseignant, heures, config) {
  const hs     = heures.filter(h => h.enseignant_id === enseignant.id);
  const cm     = hs.filter(h => (h.type || h.type_heure) === 'CM').reduce((s,h) => s + Number(h.duree), 0);
  const td     = hs.filter(h => (h.type || h.type_heure) === 'TD').reduce((s,h) => s + Number(h.duree), 0);
  const tp     = hs.filter(h => (h.type || h.type_heure) === 'TP').reduce((s,h) => s + Number(h.duree), 0);
  const totH   = cm + td + tp;
  const equiv  = (config.equiv_cm_td || 1.5);
  const totEquiv = cm * equiv + td + tp;

  // Quota selon le grade (nouveau comportement)
  const norm   = getQuotaParGrade(enseignant.grade);
  const hCompl = Math.max(totEquiv - norm, 0);

  const montant = cm * (config.taux_cm || 3500)
                + td * (config.taux_td || 2500)
                + tp * (config.taux_tp || 2000);

  return { cm, td, tp, totH, totEquiv, norm, hCompl, montant };
}

/**
 * Statistiques mensuelles
 */
export function calcMensuel(heures) {
  const map = {};
  heures.forEach(h => {
    const mois = (h.date || h.date_cours || '').substring(0, 7);
    if (!mois) return;
    if (!map[mois]) map[mois] = { mois, CM: 0, TD: 0, TP: 0 };
    const t = h.type || h.type_heure;
    if (t) map[mois][t] = (map[mois][t] || 0) + Number(h.duree);
  });
  return Object.values(map).sort((a,b) => a.mois.localeCompare(b.mois));
}

/**
 * Export CSV
 */
export function exportCSV(rows, columns, filename) {
  const bom  = '\uFEFF';
  const head = columns.map(c => c.label).join(',');
  const body = rows.map(row =>
    columns.map(c => {
      const val = typeof c.key === 'function' ? c.key(row) : row[c.key];
      const s   = val === null || val === undefined ? '' : String(val);
      return s.includes(',') || s.includes('"') || s.includes('\n')
        ? `"${s.replace(/"/g,'""')}"` : s;
    }).join(',')
  ).join('\n');
  const blob = new Blob([bom + head + '\n' + body], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

/**
 * Export JSON (sauvegarde complète)
 */
export function exportJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

/**
 * Import JSON (restauration)
 */
export function importJSON(onLoad) {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = '.json';
  input.onchange = ev => {
    const file = ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const parsed = JSON.parse(e.target.result);
        onLoad(parsed);
      } catch {
        onLoad(null);
      }
    };
    reader.readAsText(file);
  };
  input.click();
}

/**
 * Génère un identifiant unique pour un enseignant
 * Format : ENS_NOM3PRENOM3_ANNEE
 * Ex: ENS_KOUADJ_2025
 */
export function genererIdentifiant(nom, prenom) {
  const n = nom.toUpperCase().replace(/[^A-Z]/g, '').substring(0, 3);
  const p = prenom.toUpperCase().replace(/[^A-Z]/g, '').substring(0, 3);
  const y = new Date().getFullYear().toString().substring(2);
  return `ENS_${n}${p}_${y}`;
}

/**
 * Impression PDF fiche individuelle
 */
export function printFiche(ens, stats, heures, matieres, config) {
  const getMat = id => matieres.find(m => m.id === id);
  const seances = heures
    .filter(h => h.enseignant_id === ens.id)
    .sort((a,b) => (b.date||b.date_cours||'').localeCompare(a.date||a.date_cours||''))
    .map(h => {
      const mat = getMat(h.matiere_id);
      return `<tr>
        <td>${h.date||h.date_cours}</td>
        <td>${mat?.intitule||'—'}</td>
        <td>${mat?.niveau||'—'}</td>
        <td><b>${h.type||h.type_heure}</b></td>
        <td>${h.duree}h</td>
        <td>${h.salle||'—'}</td>
        <td>${h.conteste ? '⚠ Contesté' : '—'}</td>
      </tr>`;
    }).join('');

  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8">
    <title>Fiche — ${ens.prenom} ${ens.nom}</title>
    <style>
      body{font-family:Arial,sans-serif;font-size:12px;padding:20px;color:#111}
      h1{font-size:18px;color:#1565C0;margin-bottom:4px}
      .meta{color:#666;font-size:11px;margin-bottom:18px}
      table{width:100%;border-collapse:collapse;margin-bottom:16px}
      th{background:#e8f0fb;padding:7px 10px;font-size:10px;text-transform:uppercase;
         letter-spacing:.5px;border-bottom:2px solid #bbcde8;color:#1565C0;text-align:left}
      td{padding:7px 10px;border-bottom:1px solid #f0f4fa}
      .total{font-weight:700;color:#1565C0;font-size:15px}
      .badge{padding:2px 8px;border-radius:4px;font-size:10px;font-weight:700}
      .badge-warn{background:#fff3e0;color:#e65100}
    </style></head><body>
    <h1>Fiche individuelle — ${ens.prenom} ${ens.nom}</h1>
    <div class="meta">${ens.grade} — ${ens.departement} — ${ens.statut} | Quota : ${stats.norm}h | Année ${config.annee}</div>
    <table>
      <tr><td>Heures CM</td><td><b>${stats.cm}h</b></td><td>× ${config.taux_cm} FCFA</td><td>${(stats.cm*config.taux_cm).toLocaleString()} FCFA</td></tr>
      <tr><td>Heures TD</td><td><b>${stats.td}h</b></td><td>× ${config.taux_td} FCFA</td><td>${(stats.td*config.taux_td).toLocaleString()} FCFA</td></tr>
      <tr><td>Heures TP</td><td><b>${stats.tp}h</b></td><td>× ${config.taux_tp} FCFA</td><td>${(stats.tp*config.taux_tp).toLocaleString()} FCFA</td></tr>
      ${stats.hCompl>0?`<tr><td>H. complémentaires</td><td colspan="3"><span class="badge badge-warn">+${stats.hCompl.toFixed(1)}h au-delà de ${stats.norm}h</span></td></tr>`:''}
      <tr><td colspan="3" class="total">Montant total</td><td class="total">${stats.montant.toLocaleString()} FCFA</td></tr>
    </table>
    <h2 style="font-size:13px;color:#1565C0;margin-bottom:8px">Détail des séances (${heures.filter(h=>h.enseignant_id===ens.id).length})</h2>
    <table>
      <thead><tr><th>Date</th><th>Matière</th><th>Niveau</th><th>Type</th><th>Durée</th><th>Salle</th><th>Statut</th></tr></thead>
      <tbody>${seances}</tbody>
    </table>
    <script>window.onload=()=>window.print()<\/script>
    </body></html>`);
  win.document.close();
}

export function printPaiements(enseignants, heures, config) {
  const rows = enseignants.map(e => {
    const s = calcStats(e, heures, config);
    return `<tr>
      <td><b>${e.prenom} ${e.nom}</b><br><small>${e.grade} — ${e.departement}</small></td>
      <td>${e.statut}</td>
      <td>${s.cm}h</td><td>${s.td}h</td><td>${s.tp}h</td>
      <td>${s.totH}h</td>
      <td>${s.norm}h</td>
      <td>${s.hCompl>0?`+${s.hCompl.toFixed(1)}h`:'—'}</td>
      <td><b>${s.montant.toLocaleString()} FCFA</b></td>
    </tr>`;
  }).join('');
  const total = enseignants.reduce((s,e)=>s+calcStats(e,heures,config).montant,0);
  const win = window.open('','_blank');
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8">
    <title>État de paiement — ${config.annee}</title>
    <style>body{font-family:Arial;font-size:11px;padding:16px}
    h1{font-size:16px;color:#1565C0}table{width:100%;border-collapse:collapse}
    th{background:#e8f0fb;padding:6px 8px;font-size:9px;text-transform:uppercase;
       border-bottom:2px solid #bbcde8;color:#1565C0;text-align:left}
    td{padding:6px 8px;border-bottom:1px solid #f0f4fa}
    .total{font-weight:700;background:#e8f0fb;color:#1565C0}</style></head><body>
    <h1>État de paiement — ${config.annee}</h1>
    <p style="font-size:11px;color:#666;margin-bottom:14px">
      CM ${config.taux_cm.toLocaleString()} FCFA | TD ${config.taux_td.toLocaleString()} FCFA | TP ${config.taux_tp.toLocaleString()} FCFA
    </p>
    <table><thead><tr>
      <th>Enseignant</th><th>Statut</th><th>CM</th><th>TD</th><th>TP</th>
      <th>Total H.</th><th>Quota</th><th>H.Compl.</th><th>Montant</th>
    </tr></thead><tbody>${rows}
    <tr class="total"><td colspan="8">TOTAL GÉNÉRAL</td><td>${total.toLocaleString()} FCFA</td></tr>
    </tbody></table>
    <script>window.onload=()=>window.print()<\/script>
    </body></html>`);
  win.document.close();
}
