import { Check, Pipette } from "lucide-react";
import { STRINGS, type Lang } from "../i18n/strings";
import { INK_SWATCHES, PAPER_SWATCHES, type DesignState } from "../state/design";

interface ColorControlProps {
  design: DesignState;
  lang: Lang;
  onChange: (patch: Partial<DesignState>) => void;
  onOpenPicker: (target: "ink" | "paper") => void;
}

export function ColorControl({
  design,
  lang,
  onChange,
  onOpenPicker,
}: ColorControlProps) {
  const t = STRINGS[lang];
  const isCustomInk = !INK_SWATCHES.includes(design.ink.toLowerCase());
  const isCustomPaper = !PAPER_SWATCHES.includes(design.paper.toLowerCase());

  return (
    <div className="qd-color-grid">
      <div>
        <div className="qd-section-label" style={{ marginBottom: 7 }}>
          {t.inkColor}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          {INK_SWATCHES.map((hex) => {
            const active = design.ink.toLowerCase() === hex;
            return (
              <button
                key={hex}
                type="button"
                className="qd-swatch"
                style={{ background: hex }}
                data-selected={active ? "true" : "false"}
                aria-label={`Tinta ${hex}`}
                onClick={() => onChange({ ink: hex })}
              >
                {active && <Check size={14} color="#ffffff" strokeWidth={3} />}
              </button>
            );
          })}
          <button
            type="button"
            className="qd-swatch qd-swatch-rainbow"
            data-selected={isCustomInk ? "true" : "false"}
            aria-label="Pilih warna tinta bebas"
            onClick={() => onOpenPicker("ink")}
          >
            <Pipette
              size={13}
              color="#1b1920"
              style={{ background: "rgba(255,255,255,0.85)", borderRadius: "50%", padding: 1 }}
            />
          </button>
        </div>
      </div>

      <div>
        <div className="qd-section-label" style={{ marginBottom: 7 }}>
          {t.paperColor}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          {PAPER_SWATCHES.map((hex) => {
            const active = design.paper.toLowerCase() === hex;
            return (
              <button
                key={hex}
                type="button"
                className="qd-swatch"
                style={{ background: hex }}
                data-selected={active ? "true" : "false"}
                aria-label={`Kertas ${hex}`}
                onClick={() => onChange({ paper: hex })}
              >
                {active && <Check size={14} color="#1b1920" strokeWidth={3} />}
              </button>
            );
          })}
          <button
            type="button"
            className="qd-swatch qd-swatch-rainbow"
            data-selected={isCustomPaper ? "true" : "false"}
            aria-label="Pilih warna kertas bebas"
            onClick={() => onOpenPicker("paper")}
          >
            <Pipette
              size={13}
              color="#1b1920"
              style={{ background: "rgba(255,255,255,0.85)", borderRadius: "50%", padding: 1 }}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
