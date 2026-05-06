/**
 * Dialog de confirmation réutilisable
 * Remplace window.confirm() pour une meilleure UX
 *
 * Usage :
 *   const [confirm, setConfirm] = useState(null);
 *   <ConfirmDialog
 *     open={!!confirm}
 *     title="Supprimer ?"
 *     message="Cette action est irréversible."
 *     onConfirm={() => { doDelete(); setConfirm(null); }}
 *     onCancel={() => setConfirm(null)}
 *   />
 */
export default function ConfirmDialog({ open, title, message, confirmLabel = 'Confirmer', danger = false, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,.42)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 600,
      }}
      onClick={e => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div style={{
        background: 'var(--surface)',
        borderRadius: 12,
        width: 380,
        padding: '24px',
        boxShadow: '0 8px 32px rgba(0,0,0,.14)',
      }}>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>{title}</div>
        {message && (
          <div style={{ fontSize: 13.5, color: 'var(--text2)', marginBottom: 20, lineHeight: 1.5 }}>
            {message}
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button className="btn" onClick={onCancel}>Annuler</button>
          <button
            className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
            style={danger ? { background: 'var(--danger)', color: '#fff', borderColor: 'var(--danger)' } : {}}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
