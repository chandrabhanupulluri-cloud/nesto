import { useEffect } from "react";
import "./Toast.css";

type Props = {
  message: string | null;
  variant?: "success" | "error";
  onDismiss: () => void;
};

export function Toast({ message, variant = "success", onDismiss }: Props) {
  useEffect(() => {
    if (!message) return;
    const t = window.setTimeout(onDismiss, 3800);
    return () => window.clearTimeout(t);
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <div
      className={`toast toast-${variant}`}
      role="status"
      aria-live="polite"
    >
      <span className="toast-text">{message}</span>
      <button type="button" className="toast-close" onClick={onDismiss}>
        Dismiss
      </button>
    </div>
  );
}
