import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Coffee,
  Heart,
  LayoutGrid,
  Maximize2,
  Play,
  QrCode,
  Redo2,
  SlidersHorizontal,
  Undo2,
} from "lucide-react";
import {
  QUIET_MODULES,
  renderArtQrToCanvas,
  type ArtBuildResult,
  type ViewMode,
} from "../engine/artQr";
import { startLiveReplay } from "../engine/animate";
import { STRINGS, type Lang } from "../i18n/strings";
import type { DesignState } from "../state/design";
import { ScanBadge } from "./ScanBadge";

interface PreviewPanelProps {
  design: DesignState;
  build: ArtBuildResult | null;
  checking: boolean;
  lang: Lang;
  historyCount: number;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onSaveFavorite: () => void;
  onOpenStyles: () => void;
  onOpenScanChecks: () => void;
  onOpenEnlarge: () => void;
  onOpenQris: () => void;
}

export function PreviewPanel({
  design,
  build,
  checking,
  lang,
  historyCount,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onSaveFavorite,
  onOpenStyles,
  onOpenScanChecks,
  onOpenEnlarge,
  onOpenQris,
}: PreviewPanelProps) {
  const t = STRINGS[lang];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("qr");
  const [advOpen, setAdvOpen] = useState(false);
  const [revealGrid, setRevealGrid] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const [hoverInfo, setHoverInfo] = useState<string | null>(null);
  const cancelReplayRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !build) return;
    cancelReplayRef.current?.();
    setReplaying(false);
    renderArtQrToCanvas(canvas, build, design, 720, viewMode, {
      showGrid: revealGrid && viewMode === "qr",
    });
  }, [build, design, viewMode, revealGrid]);

  useEffect(() => {
    return () => cancelReplayRef.current?.();
  }, []);

  const handleReplay = () => {
    const canvas = canvasRef.current;
    if (!canvas || !build) return;
    cancelReplayRef.current?.();
    setViewMode("qr");
    setReplaying(true);
    cancelReplayRef.current = startLiveReplay(
      canvas,
      build,
      design,
      revealGrid,
      720,
      () => setReplaying(false)
    );
  };

  const handleCanvasMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!build || viewMode !== "structure") {
      setHoverInfo(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const n = build.art.size;
    const total = n + QUIET_MODULES * 2;
    const mx = Math.floor(((e.clientX - rect.left) / rect.width) * total) - QUIET_MODULES;
    const my = Math.floor(((e.clientY - rect.top) / rect.height) * total) - QUIET_MODULES;
    if (mx < 0 || my < 0 || mx >= n || my >= n) {
      setHoverInfo(null);
      return;
    }
    const cw = build.art.codeword_map[my * n + mx];
    let role = "Fixed";
    if (cw === -2) role = "Remainder";
    else if (cw >= 0) {
      const k = build.art.codeword_kind[cw];
      role = k === 0 ? "Data" : k === 1 ? "Padding" : "Correction";
    }
    setHoverInfo(`(${mx}, ${my}) · ${role}`);
  };

  return (
    <div className="qd-studio">
      {/* Studio Top Toolbar */}
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          flexWrap: "wrap",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            className="qd-pill"
            style={{ padding: "5px 8px", gap: 2, cursor: "default" }}
          >
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo"
              style={{
                border: 0,
                background: "transparent",
                cursor: canUndo ? "pointer" : "default",
                opacity: canUndo ? 1 : 0.3,
                display: "inline-flex",
                padding: 2,
              }}
            >
              <Undo2 size={15} />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="Redo"
              style={{
                border: 0,
                background: "transparent",
                cursor: canRedo ? "pointer" : "default",
                opacity: canRedo ? 1 : 0.3,
                display: "inline-flex",
                padding: 2,
              }}
            >
              <Redo2 size={15} />
            </button>
          </div>

          <button type="button" className="qd-pill" onClick={onOpenStyles}>
            <LayoutGrid size={14} />
            {t.styles}
          </button>

          <button
            type="button"
            className="qd-pill"
            style={{ padding: "7px 10px" }}
            aria-label={t.saveFavorite}
            title={t.saveFavorite}
            onClick={onSaveFavorite}
          >
            <Heart size={14} />
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
          <button
            type="button"
            className="qd-pill"
            onClick={() => setAdvOpen((v) => !v)}
          >
            <SlidersHorizontal size={14} />
            {t.advanced}
            <ChevronDown size={13} />
          </button>

          <button
            type="button"
            className="qd-pill"
            style={{ padding: 7, width: 34, height: 34, justifyContent: "center" }}
            aria-label={t.enlargePreview}
            onClick={onOpenEnlarge}
          >
            <Maximize2 size={14} />
          </button>

          {advOpen && (
            <div
              style={{
                position: "absolute",
                top: 42,
                right: 0,
                zIndex: 25,
                width: 220,
                background: "var(--card-bg)",
                color: "var(--ink)",
                border: "2px solid var(--ink)",
                borderRadius: 14,
                boxShadow: "3px 4px 0 var(--ink)",
                padding: 10,
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              <div
                className="font-mono"
                style={{
                  fontSize: 11,
                  color: "var(--faint)",
                  padding: "2px 6px 6px",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                {build
                  ? `V${build.art.version} · ${build.art.size} × ${build.art.size} · Mask ${build.art.mask}`
                  : "Memuat..."}
              </div>
              {(
                [
                  ["qr", "QR code"],
                  ["sampling", "Sampling"],
                  ["structure", "Struktur"],
                ] as [ViewMode, string][]
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setViewMode(m);
                    setAdvOpen(false);
                  }}
                  style={{
                    border: viewMode === m ? "1.5px solid var(--ink)" : "1.5px solid transparent",
                    background: viewMode === m ? "var(--soft)" : "transparent",
                    borderRadius: 9,
                    padding: "6px 10px",
                    textAlign: "left",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main QR Canvas Card + Stacked Paper History */}
      <div className="qd-symbol-wrap">
        {historyCount >= 2 && <div className="qd-symbol-under qd-symbol-under-2" />}
        {historyCount >= 1 && <div className="qd-symbol-under qd-symbol-under-1" />}
        <div className="qd-symbol">
        {build ? (
          <canvas
            ref={canvasRef}
            onMouseMove={handleCanvasMove}
            onMouseLeave={() => setHoverInfo(null)}
            style={{ width: "100%", height: "100%", display: "block" }}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              color: "var(--faint)",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            <QrCode size={32} />
            Menyusun QR doodle...
          </div>
        )}

        {hoverInfo && viewMode === "structure" && (
          <div
            className="font-mono"
            style={{
              position: "absolute",
              bottom: 8,
              left: "50%",
              transform: "translateX(-50%)",
              background: "var(--ink)",
              color: "#fff",
              fontSize: 11,
              padding: "3px 8px",
              borderRadius: 6,
              whiteSpace: "nowrap",
            }}
          >
            {hoverInfo}
          </div>
        )}
        </div>
      </div>

      {/* Legend when Structure mode is active */}
      {viewMode === "structure" && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            justifyContent: "center",
            fontSize: 11,
            fontWeight: 600,
            background: "rgba(255,255,255,0.85)",
            padding: "5px 10px",
            borderRadius: 999,
            border: "1.5px solid var(--ink)",
          }}
        >
          {[
            ["#b7a6ea", "Fixed"],
            ["#60a5fa", "Data"],
            ["#4ade80", "Padding"],
            ["#fb923c", "Correction"],
            ["#c2c2cc", "Remainder"],
          ].map(([c, l]) => (
            <span key={l} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 9, height: 9, borderRadius: 2, background: c, border: "1px solid #1b1920" }} />
              {l}
            </span>
          ))}
        </div>
      )}

      {/* Scan Badge + Replay */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <ScanBadge
          scan={build?.scan ?? null}
          checking={checking}
          lang={lang}
          onClick={onOpenScanChecks}
        />

        <button
          type="button"
          className="qd-pill"
          onClick={handleReplay}
          disabled={!build}
        >
          <Play size={13} fill="currentColor" />
          {replaying ? t.drawing : t.replay}
        </button>
      </div>

      {/* Draw duration & Reveal grid checkbox */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontSize: 12.5,
          fontWeight: 600,
          color: "var(--ink)",
        }}
      >
        <span>{t.drawDuration}</span>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={revealGrid}
            onChange={(e) => setRevealGrid(e.target.checked)}
            style={{ width: 15, height: 15, accentColor: "#6741d1" }}
          />
          {t.revealGrid}
        </label>
      </div>

      {/* Bottom Yellow Buy Me a Coffee Donate Banner */}
      <button type="button" className="qd-banner" onClick={onOpenQris}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <Coffee size={18} />
          {t.qrisBannerLeft}
        </span>
        <span
          style={{
            fontSize: 12.5,
            fontWeight: 800,
            background: "rgba(255,255,255,0.65)",
            border: "1.4px solid #1b1920",
            borderRadius: 999,
            padding: "3px 10px",
          }}
        >
          {t.qrisBannerRight}
        </span>
      </button>
    </div>
  );
}
