import { useState } from "react";
import { Frame } from "lucide-react";
import type { Lang } from "../i18n/strings";
import type {
  DesignState,
  EyeInnerStyle,
  EyeOuterStyle,
  FrameStyle,
} from "../state/design";

interface FrameEyeControlProps {
  design: DesignState;
  lang: Lang;
  onChange: (patch: Partial<DesignState>) => void;
}

const FRAME_OPTIONS: { id: FrameStyle; labelId: string; labelEn: string }[] = [
  { id: "none", labelId: "Polos", labelEn: "None" },
  { id: "bottom", labelId: "Bawah", labelEn: "Bottom" },
  { id: "top", labelId: "Atas", labelEn: "Top" },
  { id: "balloon", labelId: "Balon", labelEn: "Balloon" },
  { id: "ribbon", labelId: "Pita", labelEn: "Ribbon" },
  { id: "phone", labelId: "HP", labelEn: "Phone" },
];

const EYE_OUTER_OPTIONS: { id: EyeOuterStyle; label: string }[] = [
  { id: "rounded", label: "Rounded" },
  { id: "square", label: "Square" },
  { id: "circle", label: "Circle" },
  { id: "leaf", label: "Leaf" },
  { id: "drop", label: "Drop" },
  { id: "flower", label: "Flower" },
];

const EYE_INNER_OPTIONS: { id: EyeInnerStyle; label: string }[] = [
  { id: "rounded", label: "Rounded" },
  { id: "square", label: "Square" },
  { id: "circle", label: "Circle" },
  { id: "diamond", label: "Diamond" },
  { id: "star", label: "Star" },
  { id: "heart", label: "Heart" },
];

export function FrameEyeControl({ design, lang, onChange }: FrameEyeControlProps) {
  const [open, setOpen] = useState(false);
  const frameStyle = design.frameStyle ?? "none";
  const eyeOuter = design.eyeOuter ?? "rounded";
  const eyeInner = design.eyeInner ?? "rounded";
  const hasGradient = Boolean(design.ink2);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <button
        type="button"
        className="qd-link"
        onClick={() => setOpen((v) => !v)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          alignSelf: "flex-start",
          color: "var(--focus)",
          fontWeight: 700,
        }}
      >
        <Frame size={13.5} />
        {lang === "en" ? "Frame, Eye & Gradient" : "Bingkai, Mata QR & Gradasi"} {open ? "−" : "+"}
      </button>

      {open && (
        <div
          style={{
            border: "1.5px solid var(--border)",
            borderRadius: 13,
            padding: 11,
            background: "var(--sub-bg)",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          {/* Frame selector */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div className="qd-section-label" style={{ fontSize: 12.5 }}>
              {lang === "en" ? "Outer Frame" : "Bingkai Luar"}
            </div>
            <div
              className="qd-seg"
              style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", width: "100%" }}
            >
              {FRAME_OPTIONS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  data-selected={frameStyle === f.id ? "true" : "false"}
                  onClick={() => onChange({ frameStyle: f.id })}
                  style={{ padding: "5px 2px", fontSize: 11.5 }}
                >
                  {lang === "en" ? f.labelEn : f.labelId}
                </button>
              ))}
            </div>
            {frameStyle !== "none" && (
              <input
                className="qd-input"
                style={{
                  border: "1.5px solid var(--border)",
                  borderRadius: 9,
                  padding: "6px 10px",
                  background: "var(--card-bg)",
                  fontSize: 13,
                  fontWeight: 600,
                }}
                value={design.frameText ?? "SCAN ME"}
                maxLength={22}
                placeholder="SCAN ME"
                onChange={(e) => onChange({ frameText: e.target.value })}
              />
            )}
          </div>

          {/* Eye shapes */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div>
              <div className="qd-section-label" style={{ fontSize: 12, marginBottom: 4 }}>
                {lang === "en" ? "Eye Border" : "Bingkai Mata"}
              </div>
              <select
                value={eyeOuter}
                onChange={(e) => onChange({ eyeOuter: e.target.value as EyeOuterStyle })}
                style={{
                  width: "100%",
                  border: "1.5px solid var(--border)",
                  borderRadius: 9,
                  padding: "5px 8px",
                  background: "var(--card-bg)",
                  color: "var(--ink)",
                  fontSize: 12.5,
                  fontWeight: 600,
                }}
              >
                {EYE_OUTER_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <div className="qd-section-label" style={{ fontSize: 12, marginBottom: 4 }}>
                {lang === "en" ? "Eye Center" : "Pusat Mata"}
              </div>
              <select
                value={eyeInner}
                onChange={(e) => onChange({ eyeInner: e.target.value as EyeInnerStyle })}
                style={{
                  width: "100%",
                  border: "1.5px solid var(--border)",
                  borderRadius: 9,
                  padding: "5px 8px",
                  background: "var(--card-bg)",
                  color: "var(--ink)",
                  fontSize: 12.5,
                  fontWeight: 600,
                }}
              >
                {EYE_INNER_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Gradient Ink */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button
                type="button"
                className="qd-toggle"
                data-on={hasGradient ? "true" : "false"}
                aria-label="Toggle Gradasi Tinta"
                onClick={() => onChange({ ink2: hasGradient ? null : "#8900d5" })}
              />
              <span className="qd-section-label" style={{ fontSize: 12.5 }}>
                {lang === "en" ? "Gradient Ink" : "Gradasi Tinta"}
              </span>
            </div>

            {hasGradient && (
              <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600 }}>
                <input
                  type="color"
                  value={design.ink2 ?? "#8900d5"}
                  onChange={(e) => onChange({ ink2: e.target.value })}
                  style={{ width: 28, height: 24, border: 0, background: "transparent", cursor: "pointer" }}
                />
                <span className="font-mono">{design.ink2}</span>
              </label>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
