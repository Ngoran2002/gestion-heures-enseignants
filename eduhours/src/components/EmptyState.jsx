/**
 * Composant d'état vide réutilisable
 * Affiché quand une liste est vide ou qu'une recherche ne donne aucun résultat
 */
export default function EmptyState({ icon = '📭', title = 'Aucun résultat', description, action, onAction }) {
  return (
    <div style={{
      textAlign: 'center',
      padding: '48px 24px',
      color: 'var(--text3)',
    }}>
      <div style={{ fontSize: 36, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text2)', marginBottom: 6 }}>
        {title}
      </div>
      {description && (
        <div style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 16, maxWidth: 280, margin: '0 auto 16px' }}>
          {description}
        </div>
      )}
      {action && onAction && (
        <button className="btn btn-primary" onClick={onAction} style={{ margin: '0 auto' }}>
          {action}
        </button>
      )}
    </div>
  );
}
