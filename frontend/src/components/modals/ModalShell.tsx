import { X } from "lucide-react";
import type { ReactNode } from "react";

interface ModalShellProps {
  title: string;
  subtitle?: string;
  maxWidth?: number;
  onClose: () => void;
  children: ReactNode;
}

export function ModalShell({
  title,
  subtitle,
  maxWidth = 520,
  onClose,
  children,
}: ModalShellProps) {
  return (
    <div
      className="qd-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="qd-modal" style={{ maxWidth }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: subtitle ? 6 : 16,
          }}
        >
          <h2>{title}</h2>
          <button
            type="button"
            className="qd-clear-btn"
            aria-label="Tutup modal"
            onClick={onClose}
            style={{ padding: 4 }}
          >
            <X size={20} />
          </button>
        </div>
        {subtitle && (
          <p style={{ margin: "0 0 16px", fontSize: 13.5, color: "var(--faint)" }}>
            {subtitle}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}
