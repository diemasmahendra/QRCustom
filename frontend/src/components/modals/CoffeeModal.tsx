import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Download, ShieldCheck, Wallet } from "lucide-react";
import {
  COFFEE_QRIS_GRID,
  COFFEE_QRIS_PAYLOAD,
} from "../../assets/coffeeQris";
import {
  buildArtQr,
  exportArtPngBlob,
  renderArtQrToCanvas,
  type ArtBuildResult,
} from "../../engine/artQr";
import type { Lang } from "../../i18n/strings";
import { DEFAULT_DESIGN, type DesignState } from "../../state/design";
import { buildQris } from "../../utils/wasmBridge";
import { ModalShell } from "./ModalShell";

interface CoffeeModalProps {
  lang?: Lang;
  onOpenQrisStudio: () => void;
  onClose: () => void;
}

const PRESET_AMOUNTS = [
  { label: "Bebas", labelEn: "Any", value: 0 },
  { label: "Rp 10rb", labelEn: "Rp 10k", value: 10000 },
  { label: "Rp 25rb", labelEn: "Rp 25k", value: 25000 },
  { label: "Rp 50rb", labelEn: "Rp 50k", value: 50000 },
];

export function CoffeeModal({
  lang = "id",
  onOpenQrisStudio,
  onClose,
}: CoffeeModalProps) {
  const isEn = lang === "en";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [amount, setAmount] = useState<number>(0);
  const [build, setBuild] = useState<ArtBuildResult | null>(null);
  const [activeDesign, setActiveDesign] = useState<DesignState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const payload =
          amount > 0
            ? await buildQris(COFFEE_QRIS_PAYLOAD, amount, null, null)
            : COFFEE_QRIS_PAYLOAD;

        const donateDesign: DesignState = {
          ...DEFAULT_DESIGN,
          text: payload,
          characterOn: true,
          characterId: "kopi",
          charSize: 100,
          charX: 0,
          charY: 0,
          handOn: true,
          handText: isEn ? "buy me a coffee ☕" : "traktir kopi ☕",
          handFont: "Loop",
          handAuto: false,
          doodlesOn: true,
          doodleDensity: "some",
          doodleSeed: 77,
          moduleStyle: "dots",
          ink: "#4a2c17",
          paper: "#fbf3e8",
          originalGrid: amount === 0 ? COFFEE_QRIS_GRID : null,
          androidFix: amount === 0,
          qrisReadOnly: true,
        };

        const res = await buildArtQr(donateDesign);
        if (!cancelled) {
          setActiveDesign(donateDesign);
          setBuild(res);
          setLoading(false);
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [amount, isEn]);

  useEffect(() => {
    if (canvasRef.current && build && activeDesign) {
      renderArtQrToCanvas(canvasRef.current, build, activeDesign, 760, "qr");
    }
  }, [build, activeDesign]);

  const handleSave = async () => {
    if (!build || !activeDesign) return;
    const blob = await exportArtPngBlob(build, activeDesign, 1400);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "qris-buy-me-a-coffee.png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <ModalShell
      title={isEn ? "Buy me a coffee" : "Traktir kopi"}
      subtitle={
        isEn
          ? "Scan with any Indonesian e-wallet or mobile banking app (QRIS)."
          : "Scan dengan e-wallet atau mobile banking Indonesia mana saja (QRIS)."
      }
      maxWidth={420}
      onClose={onClose}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {/* Clean Styled QRIS Card (no merchant/city/NMID displayed) */}
        <div
          style={{
            width: "100%",
            maxWidth: 320,
            background: "#fbf3e8",
            border: "2px solid var(--ink)",
            borderRadius: 18,
            boxShadow: "4px 5px 0 var(--ink)",
            overflow: "hidden",
            padding: 8,
            aspectRatio: "1/1",
          }}
        >
          {loading || !build ? (
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 13,
                fontWeight: 600,
                color: "#6b4226",
              }}
            >
              {isEn ? "Brewing QRIS..." : "Menyeduh QRIS..."}
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              style={{ width: "100%", height: "100%", display: "block", borderRadius: 12 }}
            />
          )}
        </div>

        {/* Tip Amount Selector */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
          {PRESET_AMOUNTS.map((p) => (
            <button
              key={p.value}
              type="button"
              className="qd-pill"
              onClick={() => setAmount(p.value)}
              style={{
                padding: "5px 12px",
                fontSize: 12.5,
                background: amount === p.value ? "var(--yellow)" : "var(--sub-bg)",
                color: amount === p.value ? "#1b1920" : "var(--ink)",
              }}
            >
              {isEn ? p.labelEn : p.label}
            </button>
          ))}
        </div>

        {/* Scan status */}
        {build && (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              fontWeight: 700,
              color: "var(--qris-ink)",
              background: "var(--qris-bg)",
              border: "1.4px solid var(--qris-border)",
              borderRadius: 999,
              padding: "4px 11px",
            }}
          >
            {build.scan.allPassed ? <CheckCircle2 size={14} /> : <ShieldCheck size={14} />}
            {isEn
              ? `Scan checks ${build.scan.passedCount}/${build.scan.total}`
              : `Cek scan ${build.scan.passedCount}/${build.scan.total}`}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", gap: 8, width: "100%" }}>
          <button
            type="button"
            className="qd-pill"
            onClick={handleSave}
            disabled={!build}
            style={{
              flex: 1,
              justifyContent: "center",
              background: "var(--ink)",
              color: "var(--paper)",
              padding: "10px 14px",
            }}
          >
            <Download size={15} />
            {isEn ? "Save QRIS image" : "Simpan gambar QRIS"}
          </button>

          <button
            type="button"
            className="qd-pill"
            onClick={() => {
              onClose();
              onOpenQrisStudio();
            }}
            style={{ padding: "10px 14px" }}
            title={isEn ? "Customize your own QRIS" : "Atur QRIS toko sendiri"}
          >
            <Wallet size={15} />
            QRIS Studio
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
