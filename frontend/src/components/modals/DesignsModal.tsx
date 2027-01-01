import { Trash2 } from "lucide-react";
import type { SavedDesign } from "../../state/design";
import { ModalShell } from "./ModalShell";

interface DesignsModalProps {
  items: SavedDesign[];
  onOpen: (item: SavedDesign) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export function DesignsModal({
  items,
  onOpen,
  onDelete,
  onClose,
}: DesignsModalProps) {
  return (
    <ModalShell
      title="Desain saya"
      subtitle="Favorit tersimpan lokal di browser ini. Klik ikon hati di studio untuk menyimpan desain aktif."
      maxWidth={560}
      onClose={onClose}
    >
      {items.length === 0 ? (
        <div
          style={{
            border: "1.5px dashed var(--border)",
            borderRadius: 14,
            padding: "28px 16px",
            textAlign: "center",
            color: "var(--faint)",
            fontSize: 13.5,
          }}
        >
          Belum ada desain favorit tersimpan.
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
          {items.map((item) => (
            <div
              key={item.id}
              style={{
                border: "1.6px solid var(--ink)",
                borderRadius: 13,
                overflow: "hidden",
                background: "#fff",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  onOpen(item);
                  onClose();
                }}
                style={{ border: 0, background: "transparent", padding: 0, cursor: "pointer" }}
              >
                <img
                  src={item.thumbnail}
                  alt={item.name}
                  style={{ width: "100%", aspectRatio: "1/1", objectFit: "cover", display: "block" }}
                />
              </button>
              <div
                style={{
                  padding: "7px 9px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 6,
                  borderTop: "1.5px solid var(--ink)",
                }}
              >
                <span
                  style={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {item.name}
                </span>
                <button
                  type="button"
                  className="qd-clear-btn"
                  aria-label="Hapus favorit"
                  onClick={() => onDelete(item.id)}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </ModalShell>
  );
}
