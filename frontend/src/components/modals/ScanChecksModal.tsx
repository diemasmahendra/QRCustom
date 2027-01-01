import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import type { ArtBuildResult } from "../../engine/artQr";
import type { Lang } from "../../i18n/strings";
import { ModalShell } from "./ModalShell";

interface ScanChecksModalProps {
  build: ArtBuildResult | null;
  lang?: Lang;
  onClose: () => void;
}

export function ScanChecksModal({ build, lang = "id", onClose }: ScanChecksModalProps) {
  const scan = build?.scan;
  const isEn = lang === "en";

  return (
    <ModalShell
      title={isEn ? "Scan checks" : "Cek scan"}
      subtitle={
        scan?.allPassed
          ? isEn
            ? "Original destination preserved. Both QR readers (ZXing & jsQR) passed and the code is ready to export."
            : "Tujuan asli terjaga. Kedua pembaca QR (ZXing & jsQR) lolos semua tes dan kode siap di-export."
          : isEn
            ? "Some reader checks did not pass. Try shrinking the character or increasing contrast."
            : "Beberapa tes pembaca QR belum lolos. Coba perkecil ukuran karakter atau naikkan kontras warna."
      }
      maxWidth={480}
      onClose={onClose}
    >
      {scan ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {scan.results.map((r) => (
            <div
              key={r.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                padding: "9px 12px",
                borderRadius: 11,
                border: "1.5px solid var(--ink)",
                background: r.passed ? "var(--qris-bg)" : "var(--warn-bg)",
                color: "var(--ink)",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              <span>{r.label}</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontWeight: 700 }}>
                {r.passed ? (
                  <>
                    <CheckCircle2 size={15} color="var(--qris-ink)" />
                    {isEn ? "Passed" : "Lolos"}
                  </>
                ) : (
                  <>
                    <XCircle size={15} color="#ef4444" />
                    {isEn ? "Failed" : "Gagal"}
                  </>
                )}
              </span>
            </div>
          ))}

          {build && !build.isPlainFallback && (
            <div
              className="font-mono"
              style={{
                marginTop: 6,
                fontSize: 11.5,
                color: "var(--faint)",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>
                V{build.art.version} · EC {build.art.ec_level} · Margin {build.margin}
              </span>
              <span>Glyph {build.glyphScale.toFixed(1)}×</span>
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5 }}>
          <AlertTriangle size={16} />{" "}
          {isEn ? "No scan results yet." : "Belum ada hasil pengecekan."}
        </div>
      )}
    </ModalShell>
  );
}
