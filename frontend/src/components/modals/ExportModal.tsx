import { useState } from "react";
import { Film, FileCode2, Image as ImageIcon, Sparkles } from "lucide-react";
import { buildArtSvg, exportArtPngBlob, type ArtBuildResult } from "../../engine/artQr";
import { exportGifBlob, exportVideoBlob } from "../../engine/animate";
import type { DesignState } from "../../state/design";
import { ModalShell } from "./ModalShell";

interface ExportModalProps {
  build: ArtBuildResult;
  design: DesignState;
  onClose: () => void;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ExportModal({ build, design, onClose }: ExportModalProps) {
  const [includeGrid, setIncludeGrid] = useState(false);
  const [busyLabel, setBusyLabel] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const handlePng = async () => {
    setBusyLabel("Membuat PNG...");
    setProgress(50);
    try {
      const blob = await exportArtPngBlob(build, design, 1600);
      triggerDownload(blob, "qrmaker.png");
    } finally {
      setBusyLabel(null);
      setProgress(0);
    }
  };

  const handleSvg = () => {
    const svg = buildArtSvg(build, design);
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    triggerDownload(blob, "qrmaker.svg");
  };

  const handleGif = async () => {
    setBusyLabel("Merender GIF...");
    setProgress(0);
    try {
      const blob = await exportGifBlob(build, design, includeGrid, setProgress);
      triggerDownload(blob, "qrmaker.gif");
    } finally {
      setBusyLabel(null);
      setProgress(0);
    }
  };

  const handleVideo = async () => {
    setBusyLabel("Merekam video (8–10d)...");
    setProgress(0);
    try {
      const { blob, ext } = await exportVideoBlob(
        build,
        design,
        includeGrid,
        setProgress
      );
      triggerDownload(blob, `qrmaker.${ext}`);
    } finally {
      setBusyLabel(null);
      setProgress(0);
    }
  };

  return (
    <ModalShell
      title="Export QR"
      subtitle="Pilih format untuk dibagikan, dicetak, atau dijadikan animasi."
      maxWidth={480}
      onClose={onClose}
    >
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 11 }}>
        <button
          type="button"
          className="qd-tile"
          disabled={Boolean(busyLabel)}
          onClick={handlePng}
          style={{ padding: "18px 10px", gap: 6 }}
        >
          <ImageIcon size={24} />
          <span style={{ fontWeight: 700, fontSize: 15 }}>PNG</span>
          <span style={{ fontSize: 11.5, color: "var(--faint)" }}>
            1600 px · Siap dibagikan
          </span>
        </button>

        <button
          type="button"
          className="qd-tile"
          disabled={Boolean(busyLabel)}
          onClick={handleSvg}
          style={{ padding: "18px 10px", gap: 6 }}
        >
          <FileCode2 size={24} />
          <span style={{ fontWeight: 700, fontSize: 15 }}>SVG</span>
          <span style={{ fontSize: 11.5, color: "var(--faint)" }}>
            Vektor tajam untuk cetak
          </span>
        </button>

        <button
          type="button"
          className="qd-tile"
          disabled={Boolean(busyLabel)}
          onClick={handleVideo}
          style={{ padding: "18px 10px", gap: 6 }}
        >
          <Film size={24} />
          <span style={{ fontWeight: 700, fontSize: 15 }}>MP4 / WebM</span>
          <span style={{ fontSize: 11.5, color: "var(--faint)" }}>
            1080 px · 30 fps · {includeGrid ? "10d" : "8d"}
          </span>
        </button>

        <button
          type="button"
          className="qd-tile"
          disabled={Boolean(busyLabel)}
          onClick={handleGif}
          style={{ padding: "18px 10px", gap: 6 }}
        >
          <Sparkles size={24} />
          <span style={{ fontWeight: 700, fontSize: 15 }}>GIF</span>
          <span style={{ fontSize: 11.5, color: "var(--faint)" }}>
            640 px · Loop · {includeGrid ? "10d" : "8d"}
          </span>
        </button>
      </div>

      <label
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 9,
          marginTop: 16,
          padding: "11px 12px",
          border: "1.5px solid var(--border)",
          borderRadius: 11,
          background: "#faf9fd",
          cursor: "pointer",
          fontSize: 13,
        }}
      >
        <input
          type="checkbox"
          checked={includeGrid}
          onChange={(e) => setIncludeGrid(e.target.checked)}
          style={{ marginTop: 2, width: 16, height: 16, accentColor: "#6741d1" }}
        />
        <span>
          <strong>Sertakan tampilan grid di MP4/WebM &amp; GIF</strong>
          <br />
          <span style={{ fontSize: 11.5, color: "var(--faint)" }}>
            Animasi menggambar selama 5 detik lalu menahan hasil akhir 3 detik.
            Grid opsional menambah 2 detik.
          </span>
        </span>
      </label>

      {busyLabel && (
        <div style={{ marginTop: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
            <span>{busyLabel}</span>
            <span>{progress}%</span>
          </div>
          <div style={{ height: 8, background: "#ece9f3", borderRadius: 999, overflow: "hidden", border: "1.5px solid var(--ink)" }}>
            <div style={{ width: `${progress}%`, height: "100%", background: "var(--purple)", transition: "width 0.12s ease" }} />
          </div>
        </div>
      )}
    </ModalShell>
  );
}
