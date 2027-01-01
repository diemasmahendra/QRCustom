import { useRef } from "react";
import { Download, Link2, Lock, RotateCcw, ScanLine, ShieldCheck, X } from "lucide-react";
import type { QrisInfo } from "../types";
import type { ArtBuildResult } from "../engine/artQr";
import { STRINGS, type Lang } from "../i18n/strings";
import { autoHandText, type DesignState } from "../state/design";
import { CharacterPicker } from "./CharacterPicker";
import { HandwrittenControl } from "./HandwrittenControl";
import { DoodleControl } from "./DoodleControl";
import { FrameEyeControl } from "./FrameEyeControl";
import { ColorControl } from "./ColorControl";

interface ControlsPanelProps {
  design: DesignState;
  qrisInfo: QrisInfo | null;
  build: ArtBuildResult | null;
  lang: Lang;
  plainNotice?: string;
  onChange: (patch: Partial<DesignState>) => void;
  onReset: () => void;
  onImportQrFile: (file: File) => void;
  onOpenCharacters: () => void;
  onOpenColorPicker: (target: "ink" | "paper") => void;
  onOpenExport: () => void;
  onOpenQris: () => void;
}

export function ControlsPanel({
  design,
  qrisInfo,
  build,
  lang,
  plainNotice,
  onChange,
  onReset,
  onImportQrFile,
  onOpenCharacters,
  onOpenColorPicker,
  onOpenExport,
  onOpenQris,
}: ControlsPanelProps) {
  const t = STRINGS[lang];
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="qd-controls">
      {/* 1. Link atau teks / Source QR */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <span className="qd-section-label">
            {qrisInfo ? t.sourceQr : t.linkOrText}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              className="qd-pill-soft"
              onClick={() => fileRef.current?.click()}
            >
              <ScanLine size={13} />
              {qrisInfo ? t.replaceQr : t.importQr}
            </button>
            <button
              type="button"
              className="qd-link"
              onClick={onReset}
              style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
            >
              <RotateCcw size={12.5} />
              {t.reset}
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            style={{ display: "none" }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImportQrFile(f);
              e.target.value = "";
            }}
          />
        </div>

        {qrisInfo && design.qrisReadOnly ? (
          <div
            style={{
              background: "var(--qris-bg)",
              border: "1.5px solid var(--qris-border)",
              borderRadius: 13,
              padding: "11px 13px",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: "var(--qris-ink)",
                }}
              >
                <Lock size={13} />
                {t.qrisReadOnly}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button
                  type="button"
                  onClick={onOpenQris}
                  style={{
                    border: 0,
                    background: "transparent",
                    color: "var(--qris-ink)",
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {t.setAmount}
                </button>
                <button
                  type="button"
                  className="qd-clear-btn"
                  aria-label="Keluar mode QRIS"
                  onClick={() =>
                    onChange({
                      text: "https://example.com/",
                      originalGrid: null,
                      qrisReadOnly: false,
                      ...(design.handAuto ? { handText: "scan me!" } : {}),
                    })
                  }
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
              <strong style={{ fontSize: 17, color: "var(--ink)" }}>
                {qrisInfo.merchant_name || "Merchant QRIS"}
              </strong>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: "var(--faint)" }}>
                {qrisInfo.is_dynamic ? t.dynamicLabel : t.staticLabel}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12,
                color: "var(--qris-ink)",
                fontWeight: 500,
              }}
            >
              <ShieldCheck size={14} color="var(--qris-ink)" />
              <span>{qrisInfo.crc_valid ? t.checksumOk : t.checksumBad}</span>
            </div>

            <div
              style={{
                borderTop: "1px solid var(--qris-border)",
                paddingTop: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button
                  type="button"
                  className="qd-toggle"
                  data-on={design.androidFix ? "true" : "false"}
                  aria-label="Toggle Android fix"
                  onClick={() => onChange({ androidFix: !design.androidFix })}
                />
                <span style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)" }}>
                  {t.androidFix}
                </span>
              </div>
              <span className="font-mono" style={{ fontSize: 11.5, color: "var(--qris-ink)", fontWeight: 600 }}>
                {design.androidFix && design.originalGrid
                  ? `${t.origGrid} · V${build?.art.version ?? "?"}-${build?.art.ec_level ?? "?"}`
                  : `${t.reEncode} · V${build?.art.version ?? "?"}-${build?.art.ec_level ?? "?"}`}
              </span>
            </div>
          </div>
        ) : (
          <>
            <div className="qd-input-wrap">
              <Link2 size={16} color="var(--faint)" />
              <input
                className="qd-input"
                value={design.text}
                placeholder={t.linkPlaceholder}
                onChange={(e) => {
                  const nextText = e.target.value;
                  onChange({
                    text: nextText,
                    originalGrid: null,
                    qrisReadOnly: false,
                    ...(design.handAuto ? { handText: autoHandText(nextText) } : {}),
                  });
                }}
              />
              {design.text && (
                <button
                  type="button"
                  className="qd-clear-btn"
                  aria-label="Hapus teks"
                  onClick={() => onChange({ text: "", originalGrid: null, qrisReadOnly: false })}
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {qrisInfo && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  background: "#eafaf1",
                  border: "1.5px solid #1b1920",
                  borderRadius: 10,
                  padding: "6px 10px",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  QRIS · {qrisInfo.merchant_name || "Merchant"} ·{" "}
                  {qrisInfo.is_dynamic ? "Dinamis" : "Statis"}
                </span>
                <button
                  type="button"
                  onClick={onOpenQris}
                  style={{
                    border: 0,
                    background: "transparent",
                    color: "#0f6b45",
                    fontWeight: 700,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  Atur nominal
                </button>
              </div>
            )}
          </>
        )}

        {plainNotice && (
          <div
            style={{
              background: "var(--warn-bg)",
              border: "1.5px solid #1b1920",
              borderRadius: 10,
              padding: "7px 10px",
              fontSize: 11.5,
              fontWeight: 600,
            }}
          >
            {plainNotice}
          </div>
        )}
      </div>

      {/* 2. Karakter */}
      <CharacterPicker
        design={design}
        lang={lang}
        onChange={onChange}
        onOpenModal={onOpenCharacters}
      />

      {/* 3. Tulisan tangan */}
      <HandwrittenControl design={design} lang={lang} onChange={onChange} />

      {/* 4. Doodle */}
      <DoodleControl design={design} lang={lang} onChange={onChange} />

      {/* 4b. Bingkai, Mata QR & Gradasi (ScanQR styles) */}
      <FrameEyeControl design={design} lang={lang} onChange={onChange} />

      {/* 5. Warna tinta & kertas */}
      <ColorControl design={design} lang={lang} onChange={onChange} onOpenPicker={onOpenColorPicker} />

      {/* 6. Export QR CTA */}
      <button type="button" className="qd-export-cta" onClick={onOpenExport}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 9, fontWeight: 700, fontSize: 15.5 }}>
          <Download size={18} />
          {t.exportQr}
        </span>
        <span className="font-mono" style={{ fontSize: 11.5, opacity: 0.8 }}>
          PNG · SVG · MP4 · GIF
        </span>
      </button>
    </div>
  );
}
