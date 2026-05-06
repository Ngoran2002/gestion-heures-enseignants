export default function Modal({ title, onClose, onSubmit, submitLabel = 'Enregistrer', children, wide = false }) {
  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" style={wide ? { maxWidth: 700 } : {}}>
        <div className="modal-header">
          <span className="modal-title">{title}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">{children}</div>
        <div className="modal-footer">
          <button className="btn" onClick={onClose}>Annuler</button>
          {onSubmit && (
            <button className="btn btn-primary" onClick={onSubmit}>{submitLabel}</button>
          )}
        </div>
      </div>
    </div>
  );
}
