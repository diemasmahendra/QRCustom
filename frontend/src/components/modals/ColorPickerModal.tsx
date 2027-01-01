import { useState } from "react";
import { HexColorPicker } from "react-colorful";
import type { Lang } from "../../i18n/strings";
import { ModalShell } from "./ModalShell";

interface ColorPickerModalProps {
  target: "ink" | "paper";
  initialColor: string;
  lang?: Lang;
  onApply: (hex: string) => void;
  onClose: () => void;
}

export function ColorPickerModal({
  target,
  initialColor,
  lang = "id",
  onApply,
  onClose,
}: ColorPickerModalProps) {
  const isEn = lang === "en";
  const [color, setColor] = useState(initialColor);
  const preset =
    target === "ink"
      ? { name: "Violet", hex: "#5b21b6" }
      : { name: "Lilac", hex: "#ede4ff" };

  return (
    <ModalShell
      title={
        isEn
          ? target === "ink"
            ? "Pick ink color"
            : "Pick paper color"
          : target === "ink"
            ? "Pilih warna tinta"
            : "Pilih warna kertas"
      }
      maxWidth={360}
      onClose={onClose}
    >
      <div className="qd-colorful">
        <HexColorPicker color={color} onChange={setColor} />
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginTop: 14,
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            border: "1.5px solid var(--ink)",
            background: color,
            flexShrink: 0,
          }}
        />
        <input
          className="qd-input font-mono"
          value={color.toUpperCase()}
          onChange={(e) => setColor(e.target.value)}
          style={{
            border: "1.5px solid var(--border)",
            borderRadius: 10,
            padding: "8px 10px",
            fontSize: 13.5,
          }}
        />
        <button
          type="button"
          className="qd-pill"
          style={{ padding: "7px 12px", fontSize: 12 }}
          onClick={() => setColor(preset.hex)}
        >
          <span
            style={{
              width: 11,
              height: 11,
              borderRadius: "50%",
              background: preset.hex,
              border: "1px solid var(--ink)",
              display: "inline-block",
            }}
          />
          {preset.name}
        </button>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 18 }}>
        <button type="button" className="qd-pill" onClick={onClose}>
          Batal
        </button>
        <button
          type="button"
          className="qd-pill"
          style={{ background: "var(--ink)", color: "#fff" }}
          onClick={() => {
            if (/^#[0-9a-fA-F]{6}$/.test(color)) {
              onApply(color.toLowerCase());
            }
            onClose();
          }}
        >
          Terapkan
        </button>
      </div>
    </ModalShell>
  );
}
