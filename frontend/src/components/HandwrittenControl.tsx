import { Pencil, X } from "lucide-react";
import { STRINGS, type Lang } from "../i18n/strings";
import { autoHandText, HAND_EMOJI_CHIPS, HAND_FONTS, type DesignState } from "../state/design";

interface HandwrittenControlProps {
  design: DesignState;
  lang: Lang;
  onChange: (patch: Partial<DesignState>) => void;
}

export function HandwrittenControl({ design, lang, onChange }: HandwrittenControlProps) {
  const t = STRINGS[lang];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <button
            type="button"
            className="qd-toggle"
            data-on={design.handOn ? "true" : "false"}
            aria-label="Toggle Tulisan tangan"
            onClick={() => onChange({ handOn: !design.handOn })}
          />
          <span className="qd-section-label">{t.handwritten}</span>
        </div>

        <button
          type="button"
          className="qd-link"
          onClick={() =>
            onChange({
              handAuto: true,
              handOn: true,
              handText: autoHandText(design.text),
            })
          }
        >
          {t.useAuto}
        </button>
      </div>

      <div
        className="qd-input-wrap"
        style={{ opacity: design.handOn ? 1 : 0.5, padding: "5px 11px" }}
      >
        <Pencil size={15} color="#696671" />
        <input
          className="qd-input font-note"
          style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.1 }}
          value={design.handText}
          placeholder="scan me! ✨"
          maxLength={28}
          onChange={(e) =>
            onChange({ handText: e.target.value, handAuto: false, handOn: true })
          }
        />
        {design.handText && (
          <button
            type="button"
            className="qd-clear-btn"
            aria-label="Hapus tulisan"
            onClick={() => onChange({ handText: "", handAuto: false })}
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* Quick Emoji & Emoticon chips */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 5,
          flexWrap: "wrap",
          opacity: design.handOn ? 1 : 0.5,
        }}
      >
        {HAND_EMOJI_CHIPS.map((em) => (
          <button
            key={em}
            type="button"
            onClick={() =>
              onChange({
                handOn: true,
                handAuto: false,
                handText: `${design.handText}${design.handText && !design.handText.endsWith(" ") ? " " : ""}${em}`.slice(0, 28),
              })
            }
            style={{
              border: "1.2px solid var(--border)",
              background: "var(--sub-bg)",
              color: "var(--ink)",
              borderRadius: 8,
              padding: "2px 7px",
              fontSize: 12.5,
              cursor: "pointer",
              lineHeight: 1.4,
            }}
            title={`Tambah ${em}`}
          >
            {em}
          </button>
        ))}
      </div>

      <div
        className="qd-font-grid"
        style={{
          opacity: design.handOn ? 1 : 0.5,
        }}
      >
        {HAND_FONTS.map((f) => (
          <button
            key={f.id}
            type="button"
            className="qd-tile"
            data-selected={design.handOn && design.handFont === f.id ? "true" : "false"}
            onClick={() => onChange({ handOn: true, handFont: f.id })}
            style={{ padding: "6px 2px" }}
          >
            <span
              style={{
                fontFamily: f.family,
                fontWeight: f.weight,
                fontSize: f.id === "Tall" ? 21 : 17,
                lineHeight: 1.05,
                color: "var(--ink)",
              }}
            >
              Aa
            </span>
            <span style={{ fontSize: 10, fontWeight: 600, color: "var(--faint)" }}>
              {f.id}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
