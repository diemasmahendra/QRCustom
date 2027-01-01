import { Heart, Pencil, Sparkles } from "lucide-react";
import { getCharacter } from "../../assets/characters";
import type { Lang } from "../../i18n/strings";
import { STYLE_PRESETS, type DesignState } from "../../state/design";
import { ModalShell } from "./ModalShell";

interface StylesModalProps {
  lang?: Lang;
  onClose: () => void;
  onSelect: (patch: Partial<DesignState>) => void;
}

export function StylesModal({ lang = "id", onClose, onSelect }: StylesModalProps) {
  return (
    <ModalShell
      title={lang === "en" ? "Choose a style" : "Pilih gaya"}
      subtitle={
        lang === "en"
          ? "Pick a starting point. Your destination link stays the same."
          : "Pilih titik awal desain. Link tujuanmu tetap sama."
      }
      maxWidth={560}
      onClose={onClose}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: 12,
        }}
      >
        {STYLE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => {
              onSelect(preset.apply);
              onClose();
            }}
            style={{
              background: preset.bg,
              border: "1.6px solid var(--ink)",
              borderRadius: 14,
              padding: "16px 8px 12px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              cursor: "pointer",
              position: "relative",
              boxShadow: "2px 2px 0 rgba(27,25,32,0.12)",
            }}
          >
            {preset.heartBadge && (
              <Heart
                size={14}
                fill="#9f1239"
                color="#9f1239"
                style={{ position: "absolute", top: 7, right: 7 }}
              />
            )}
            {preset.charId ? (
              <img
                src={getCharacter(preset.charId).src}
                alt={preset.name}
                style={{ width: 52, height: 52, objectFit: "contain" }}
              />
            ) : preset.id === "minimal" ? (
              <div style={{ height: 52, display: "flex", alignItems: "center" }}>
                <Pencil size={26} color={preset.accent} />
              </div>
            ) : (
              <div style={{ height: 52, display: "flex", alignItems: "center" }}>
                <Sparkles size={26} color={preset.accent} />
              </div>
            )}
            <span style={{ fontSize: 13, fontWeight: 700, color: preset.accent }}>
              {preset.name}
            </span>
          </button>
        ))}
      </div>
    </ModalShell>
  );
}
