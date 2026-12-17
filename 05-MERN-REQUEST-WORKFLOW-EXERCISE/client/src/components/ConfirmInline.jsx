export default function ConfirmInline({ question, confirmLabel = 'Yes', busy = false, onConfirm, onCancel }) {
  return (
    <div className="confirm">
      <p>{question}</p>
      <div className="actions">
        <button type="button" className="danger" onClick={onConfirm} disabled={busy}>
          {busy ? 'Please wait...' : confirmLabel}
        </button>
        <button type="button" className="secondary" onClick={onCancel} disabled={busy}>
          No
        </button>
      </div>
    </div>
  )
}
