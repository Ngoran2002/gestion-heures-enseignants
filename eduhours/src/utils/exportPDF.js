/**
 * Utilitaire export PDF
 * Génère une fenêtre d'impression HTML propre pour chaque rapport.
 * Pour un vrai PDF programmatique, installer : npm install jspdf jspdf-autotable
 */

function printHTML(htmlContent, title = 'EduHours') {
  const win = window.open('', '_blank');
  win.document.write(`
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <title>${title}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: Arial, sans-serif; font-size: 12px; color: #1a1a18; padding: 20px; }
        h1 { font-size: 18px; font-weight: 700; margin-bottom: 4px; color: #1d6a4e; }
        .meta { font-size: 11px; color: #888; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        th { background: #f0efe9; text-align: left; padding: 7px 10px; font-size: 10px;
             text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e2e0d8; }
        td { padding: 7px 10px; border-bottom: 1px solid #f0efe9; }
        tr:last-child td { border-bottom: none; }
        .total-row td { font-weight: 700; background: #e8f5ef; color: #1d6a4e; }
        .badge { display: inline-block; padding: 1px 6px; border-radius: 4px; font-size: 10px;
                 font-weight: 600; background: #e8f5ef; color: #1d6a4e; }
        .badge.warn { background: #fef3d0; color: #9b6b00; }
        .badge.gray { background: #f0efe9; color: #6b6960; }
        .header-block { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
        .logo { font-size: 22px; font-weight: 800; color: #1d6a4e; }
        .logo-sub { font-size: 10px; color: #888; font-family: monospace; }
        @media print { button { display: none; } }
      </style>
    </head>
    <body>
      <div class="header-block">
        <div>
          <div class="logo">EduHours</div>
          <div class="logo-sub">Gestion des heures enseignants du supérieur</div>
        </div>
        <div style="text-align:right;font-size:11px;color:#888;">
          Imprimé le ${new Date().toLocaleDateString('fr-CI')}<br/>
          ${title}
        </div>
      </div>
      ${htmlContent}
      <script>window.onload = () => { window.print(); }<\/script>
    </body>
    </html>
  `);
  win.document.close();
}

/** PDF état de paiement */
export function printPaiements(enseignants, heures, config) {
  const { taux_cm, taux_td, taux_tp, equiv_cm_td, heures_norm_perm, annee } = config;

  let totalBudget = 0;
  const rows = enseignants.map(e => {
    const hs    = heures.filter(h => h.enseignant_id === e.id);
    const cm    = hs.filter(h => h.type === 'CM').reduce((s, h) => s + h.duree, 0);
    const td    = hs.filter(h => h.type === 'TD').reduce((s, h) => s + h.duree, 0);
    const tp    = hs.filter(h => h.type === 'TP').reduce((s, h) => s + h.duree, 0);
    const equiv = cm * equiv_cm_td + td + tp;
    const norm  = e.statut === 'Permanent' ? heures_norm_perm : 0;
    const compl = Math.max(equiv - norm, 0);
    const mont  = cm * taux_cm + td * taux_td + tp * taux_tp;
    totalBudget += mont;
    return { e, cm, td, tp, compl, mont };
  });

  const tableRows = rows.map(({ e, cm, td, tp, compl, mont }) => `
    <tr>
      <td><strong>${e.prenom} ${e.nom}</strong><br/><span style="font-size:10px;color:#888">${e.grade} — ${e.departement}</span></td>
      <td><span class="badge ${e.statut === 'Permanent' ? '' : 'gray'}">${e.statut}</span></td>
      <td>${cm}h</td>
      <td>${td}h</td>
      <td>${tp}h</td>
      <td>${cm + td + tp}h</td>
      <td>${compl > 0 ? `<span class="badge warn">${compl.toFixed(1)}h</span>` : '—'}</td>
      <td><strong>${mont.toLocaleString()} FCFA</strong></td>
    </tr>
  `).join('');

  const html = `
    <h1>État de paiement — ${annee}</h1>
    <p class="meta">Taux : CM ${taux_cm.toLocaleString()} | TD ${taux_td.toLocaleString()} | TP ${taux_tp.toLocaleString()} FCFA/h</p>
    <table>
      <thead>
        <tr>
          <th>Enseignant</th><th>Statut</th><th>CM</th><th>TD</th><th>TP</th>
          <th>Total H.</th><th>H. Compl.</th><th>Montant</th>
        </tr>
      </thead>
      <tbody>
        ${tableRows}
        <tr class="total-row">
          <td colspan="7">TOTAL GÉNÉRAL</td>
          <td>${totalBudget.toLocaleString()} FCFA</td>
        </tr>
      </tbody>
    </table>
  `;
  printHTML(html, `État de paiement ${annee}`);
}

/** PDF fiche individuelle */
export function printFiche(ens, stats, heures, matieres, config) {
  const { annee, taux_cm, taux_td, taux_tp, heures_norm_perm } = config;
  const getMat = id => matieres.find(m => m.id === id);

  const seances = heures
    .filter(h => h.enseignant_id === ens.id)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(h => {
      const mat = getMat(h.matiere_id);
      return `<tr>
        <td>${h.date}</td>
        <td>${mat?.intitule || '—'}</td>
        <td>${mat?.niveau || '—'}</td>
        <td><span class="badge ${h.type === 'CM' ? '' : h.type === 'TD' ? '' : 'warn'}">${h.type}</span></td>
        <td>${h.duree}h</td>
        <td>${h.salle || '—'}</td>
      </tr>`;
    }).join('');

  const html = `
    <h1>Fiche individuelle — ${ens.prenom} ${ens.nom}</h1>
    <p class="meta">${ens.grade} — Département ${ens.departement} | ${ens.statut} | ${ens.email} | Année ${annee}</p>

    <table style="max-width:500px;margin-bottom:20px">
      <tr><td style="padding:5px 8px;color:#888">Heures CM</td><td style="padding:5px 8px;font-weight:600">${stats.cm}h</td><td style="padding:5px 8px;color:#888">× ${taux_cm.toLocaleString()} FCFA</td><td style="padding:5px 8px">${(stats.cm * taux_cm).toLocaleString()} FCFA</td></tr>
      <tr><td style="padding:5px 8px;color:#888">Heures TD</td><td style="padding:5px 8px;font-weight:600">${stats.td}h</td><td style="padding:5px 8px;color:#888">× ${taux_td.toLocaleString()} FCFA</td><td style="padding:5px 8px">${(stats.td * taux_td).toLocaleString()} FCFA</td></tr>
      <tr><td style="padding:5px 8px;color:#888">Heures TP</td><td style="padding:5px 8px;font-weight:600">${stats.tp}h</td><td style="padding:5px 8px;color:#888">× ${taux_tp.toLocaleString()} FCFA</td><td style="padding:5px 8px">${(stats.tp * taux_tp).toLocaleString()} FCFA</td></tr>
      ${ens.statut === 'Permanent' ? `<tr><td style="padding:5px 8px;color:#888">H. complémentaires</td><td colspan="2" style="padding:5px 8px">${stats.hCompl > 0 ? `<span class="badge warn">${stats.hCompl.toFixed(1)}h au-delà de ${heures_norm_perm}h</span>` : '—'}</td><td></td></tr>` : ''}
      <tr style="border-top:2px solid #e2e0d8">
        <td colspan="3" style="padding:8px 8px 4px;font-weight:700">Montant total à payer</td>
        <td style="padding:8px 8px 4px;font-weight:800;color:#1d6a4e;font-size:14px">${stats.montant.toLocaleString()} FCFA</td>
      </tr>
    </table>

    <h2 style="font-size:13px;margin-bottom:10px;color:#1d6a4e">Détail des séances (${heures.filter(h => h.enseignant_id === ens.id).length})</h2>
    <table>
      <thead><tr><th>Date</th><th>Matière</th><th>Niveau</th><th>Type</th><th>Durée</th><th>Salle</th></tr></thead>
      <tbody>${seances}</tbody>
    </table>
  `;
  printHTML(html, `Fiche — ${ens.prenom} ${ens.nom}`);
}
