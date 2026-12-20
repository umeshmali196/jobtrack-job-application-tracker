import { useEffect } from "react";
import { Loader2, Trash2 } from "lucide-react";
import "./Modal.css";

// variant "danger" (red, for deletes) or "primary" (purple, for other confirmations)
export default function ConfirmDialog({
  title, message, confirmLabel = "Delete", loadingLabel = "Working...",
  variant = "danger", icon: Icon = Trash2, loading, onConfirm, onCancel,
}) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !loading && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [loading, onCancel]);

  const danger = variant === "danger";

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && !loading && onCancel()}>
      <div className="modal modal-sm" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
        <div className="confirm-body">
          <div
            className="confirm-icon"
            style={danger ? undefined : { background: "var(--primary-soft)", color: "var(--primary-text)" }}
          >
            <Icon size={24} />
          </div>
          <h2 id="confirm-title">{title}</h2>
          <p>{message}</p>
        </div>
        <div className="modal-foot" style={{ borderTop: 0, justifyContent: "center" }}>
          <button className="btn btn-ghost" onClick={onCancel} disabled={loading}>Cancel</button>
          <button className={`btn ${danger ? "btn-danger" : "btn-primary"}`} onClick={onConfirm} disabled={loading}>
            {loading ? <><Loader2 size={16} className="spin" /> {loadingLabel}</> : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}