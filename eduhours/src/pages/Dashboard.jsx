import { useApp } from '../context/AppContext';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const PIE_COLORS = ['#1565C0', '#1976D2', '#42A5F5'];
const BLUE       = '#1565C0';
const BLUE_LIGHT = '#e8f0fb';

function StatCard({ label, value, sub, icon, color = BLUE }) {
  return (
    <div style={{
      background: '#fff',
      border: '1px solid #e3eaf7',
      borderRadius: 12,
      padding: '18px 20px',
      borderTop: `3px solid ${color}`,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 11, color: '#888', fontWeight: 600, textTransform: 'uppercase', letterSpacing: .6, marginBottom: 8 }}>
            {label}
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#1a1a18', letterSpacing: -.5, lineHeight: 1 }}>
            {value}
          </div>
          {sub && <div style={{ marginTop: 8 }}>{sub}</div>}
        </div>
        <div style={{ fontSize: 28, opacity: .6 }}>{icon}</div>
      </div>
    </div>
  );
}

function Badge({ children, color = BLUE, bg = BLUE_LIGHT }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '2px 8px', borderRadius: 5,
      fontSize: 11.5, fontWeight: 600,
      color, background: bg,
    }}>{children}</span>
  );
}

export default function Dashboard() {
  const { data, calcStats, session } = useApp();

  const totalH      = data.heures.reduce((s, h) => s + Number(h.duree), 0);
  const totalBudget = data.enseignants.reduce((s, e) => s + calcStats(e.id).montant, 0);
  const depts       = [...new Set(data.enseignants.map(e => e.departement))];

  const deptData = depts.map(d => {
    const ids = data.enseignants.filter(e => e.departement === d).map(e => e.id);
    const h   = data.heures.filter(h => ids.includes(h.enseignant_id)).reduce((s, h) => s + Number(h.duree), 0);
    return { dept: d.length > 10 ? d.substring(0, 9) + '.' : d, h };
  }).sort((a, b) => b.h - a.h);

  const pieData = ['CM', 'TD', 'TP'].map(t => ({
    name: t,
    value: data.heures.filter(h => (h.type || h.type_heure) === t).reduce((s, h) => s + Number(h.duree), 0),
  })).filter(d => d.value > 0);

  const ensData = data.enseignants.map(e => ({
    name: e.nom,
    heures: calcStats(e.id).totH,
  })).sort((a, b) => b.heures - a.heures).slice(0, 6);

  const ensDep = data.enseignants.filter(e => calcStats(e.id).hCompl > 0);
  const perms  = data.enseignants.filter(e => e.statut === 'Permanent');
  const role   = session?.role || session;

  const roleGreet = {
    admin:      'Bienvenue, Administrateur',
    rh:         'Bienvenue, Service RH',
    enseignant: 'Bienvenue',
  };

  return (
    <div>
      {/* ── En-tête bleu ── */}
      <div style={{
        background: 'linear-gradient(135deg, #1565C0, #1976D2)',
        borderRadius: 12,
        padding: '20px 24px',
        marginBottom: 20,
        color: '#fff',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div>
          <div style={{ fontSize: 11, opacity: .7, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>
            Tableau de bord
          </div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>
            {roleGreet[role] || 'Bienvenue'}{session?.nom ? `, ${session.nom}` : ''} 👋
          </div>
          <div style={{ fontSize: 13, opacity: .8, marginTop: 4 }}>
            Année académique {data.annee} — {new Date().toLocaleDateString('fr-CI', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
          </div>
        </div>
        <div style={{ fontSize: 48, opacity: .3 }}>🎓</div>
      </div>

      {/* ── Alertes ── */}
      {ensDep.length > 0 && (
        <div style={{
          background: '#fff3e0', border: '1px solid #ffcc80',
          borderRadius: 10, padding: '11px 16px', marginBottom: 16,
          fontSize: 13, color: '#e65100', display: 'flex', alignItems: 'flex-start', gap: 9,
        }}>
          ⚠ <span><strong>{ensDep.length} enseignant(s)</strong> dépassent leur quota horaire : {ensDep.map(e => `${e.prenom} ${e.nom}`).join(', ')}.</span>
        </div>
      )}

      {/* ── KPIs ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
        <StatCard
          label="Enseignants" value={data.enseignants.length} icon="👤"
          sub={<div style={{ display:'flex', gap:4 }}>
            <Badge color="#1565C0" bg="#e8f0fb">{data.enseignants.filter(e=>e.statut==='Permanent').length} perm.</Badge>
            <Badge color="#555" bg="#f0f0f0">{data.enseignants.filter(e=>e.statut==='Vacataire').length} vac.</Badge>
          </div>}
        />
        <StatCard
          label="Heures effectuées" value={`${totalH}h`} icon="⏱" color="#1976D2"
          sub={<Badge color="#1976D2" bg="#e8f4fd">{data.heures.length} séances</Badge>}
        />
        <StatCard
          label="Matières" value={data.matieres.length} icon="📚" color="#0277bd"
          sub={<Badge color="#0277bd" bg="#e1f5fe">{depts.length} dépts.</Badge>}
        />
        <StatCard
          label="Budget prévisionnel" icon="💰" color="#00838f"
          value={<span style={{ fontSize: 18 }}>{totalBudget.toLocaleString()}</span>}
          sub={<span style={{ fontSize: 11, color: '#888' }}>FCFA</span>}
        />
      </div>

      {/* ── Graphiques ligne 1 ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 16, marginBottom: 16 }}>

        {/* Barres départements */}
        <div style={{ background:'#fff', border:'1px solid #e3eaf7', borderRadius:12, overflow:'hidden' }}>
          <div style={{ padding:'14px 18px', borderBottom:'1px solid #e3eaf7', display:'flex', alignItems:'center', gap:8 }}>
            <span style={{ color:BLUE, fontSize:14 }}>📊</span>
            <span style={{ fontSize:14, fontWeight:600, color:'#1a1a18' }}>Heures par département</span>
          </div>
          <div style={{ padding:'16px 8px 10px' }}>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={deptData} margin={{ top:0, right:16, left:-10, bottom:0 }}>
                <XAxis dataKey="dept" tick={{ fontSize:11, fill:'#888' }} />
                <YAxis tick={{ fontSize:11, fill:'#888' }} />
                <Tooltip
                  contentStyle={{ borderRadius:8, border:'1px solid #e3eaf7', fontSize:12 }}
                  formatter={v => [`${v}h`, 'Heures']}
                />
                <Bar dataKey="h" fill={BLUE} radius={[5,5,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Camembert CM/TD/TP */}
        <div style={{ background:'#fff', border:'1px solid #e3eaf7', borderRadius:12, overflow:'hidden' }}>
          <div style={{ padding:'14px 18px', borderBottom:'1px solid #e3eaf7', display:'flex', alignItems:'center', gap:8 }}>
            <span style={{ color:BLUE, fontSize:14 }}>🍩</span>
            <span style={{ fontSize:14, fontWeight:600, color:'#1a1a18' }}>Répartition CM / TD / TP</span>
          </div>
          <div style={{ padding:'8px 0 0' }}>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="45%" innerRadius={48} outerRadius={76} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:12 }} />
                <Tooltip formatter={v => [`${v}h`]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ── Top enseignants ── */}
      <div style={{ background:'#fff', border:'1px solid #e3eaf7', borderRadius:12, overflow:'hidden', marginBottom:16 }}>
        <div style={{ padding:'14px 18px', borderBottom:'1px solid #e3eaf7', display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ color:BLUE, fontSize:14 }}>🏆</span>
          <span style={{ fontSize:14, fontWeight:600, color:'#1a1a18' }}>Top enseignants — heures effectuées</span>
        </div>
        <div style={{ padding:'16px 8px 10px' }}>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={ensData} layout="vertical" margin={{ top:0, right:24, left:60, bottom:0 }}>
              <XAxis type="number" tick={{ fontSize:11, fill:'#888' }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize:12, fill:'#555' }} width={60} />
              <Tooltip
                contentStyle={{ borderRadius:8, border:'1px solid #e3eaf7', fontSize:12 }}
                formatter={v => [`${v}h`, 'Heures']}
              />
              <Bar dataKey="heures" fill="#1976D2" radius={[0,5,5,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Suivi quota permanents ── */}
      <div style={{ background:'#fff', border:'1px solid #e3eaf7', borderRadius:12, overflow:'hidden' }}>
        <div style={{
          padding:'14px 18px', borderBottom:'1px solid #e3eaf7',
          display:'flex', alignItems:'center', gap:8,
          background: BLUE_LIGHT,
        }}>
          <span style={{ color:BLUE, fontSize:14 }}>📈</span>
          <span style={{ fontSize:14, fontWeight:600, color:BLUE }}>
            Suivi quota contractuel — permanents ({data.heures_norm_perm || 192}h)
          </span>
        </div>
        <div style={{ padding:'18px' }}>
          {perms.length === 0 && <p style={{ color:'#888', fontSize:13 }}>Aucun enseignant permanent.</p>}
          {perms.map(e => {
            const s    = calcStats(e.id);
            const over = s.hCompl > 0;
            const pct  = Math.min((s.totEquiv / (data.heures_norm_perm || 192)) * 100, 100);
            return (
              <div key={e.id} style={{ marginBottom: 14 }}>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, marginBottom:5 }}>
                  <span style={{ fontWeight:600 }}>
                    {e.prenom} {e.nom}
                    <span style={{ fontWeight:400, color:'#888', marginLeft:6, fontSize:12 }}>({e.grade})</span>
                  </span>
                  <span style={{ fontFamily:'monospace', fontSize:12, color: over?'#e65100':'#888' }}>
                    {s.totH}h / {data.heures_norm_perm || 192}h
                    {over && <span style={{ marginLeft:6, color:'#e65100' }}>+{s.hCompl.toFixed(1)}h compl.</span>}
                  </span>
                </div>
                <div style={{ height:7, background:'#e3eaf7', borderRadius:4, overflow:'hidden' }}>
                  <div style={{
                    height:'100%', width:`${pct}%`,
                    background: over ? '#ff6d00' : BLUE,
                    borderRadius:4, transition:'width .3s',
                  }}/>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
