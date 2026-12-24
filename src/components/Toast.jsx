import { useEffect } from 'react';

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const id = window.setTimeout(onClose, 4500);
    return () => window.clearTimeout(id);
  }, [toast, onClose]);

  if (!toast) return null;

  return (
    <div className={`toast toast--${toast.type || 'success'}`} role="status" aria-live="polite">
      <span>{toast.text}</span>
      <button
        type="button"
        className="toast__close"
        onClick={onClose}
        aria-label="Tutup notifikasi"
      >
        &times;
      </button>
    </div>
  );
}
