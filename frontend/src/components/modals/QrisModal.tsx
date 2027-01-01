import { useEffect, useRef, useState } from "react";
import { RefreshCw, Upload } from "lucide-react";
import type { QrisInfo } from "../../types";
import { decodeQrImageFile } from "../../engine/importQr";
import { buildQris, getSampleQris, parseQris } from "../../utils/wasmBridge";
import { ModalShell } from "./ModalShell";

interface QrisModalProps {
  initialRaw: string;
  onApply: (payload: string) => void;
  onClose: () => void;
}

export function QrisModal({ initialRaw, onApply, onClose }: QrisModalProps) {
  const [raw, setRaw] = useState(initialRaw.startsWith("000201") ? initialRaw : "");
  const [amount, setAmount] = useState("");
  const [feeType, setFeeType] = useState<"none" | "fixed" | "percent">("none");
  const [feeVal, setFeeVal] = useState("");
  const [info, setInfo] = useState<QrisInfo | null>(null);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!raw.trim()) {
      setInfo(null);
      setOutput("");
      setError(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const amt = amount.trim() ? Number(amount) : null;
        const fv = feeVal.trim() ? Number(feeVal) : null;
        const built = await buildQris(
          raw.trim(),
          amt,
          feeType === "none" ? null : feeType,
          fv
        );
        const parsed = await parseQris(built);
        if (!cancelled) {
          setOutput(built);
          setInfo(parsed);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setInfo(null);
          setOutput("");
          setError(e instanceof Error ? e.message : String(e));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [raw, amount, feeType, feeVal]);

  const handleUpload = async (file: File) => {
    try {
      setError(null);
      const decoded = await decodeQrImageFile(file);
      setRaw(decoded);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal membaca gambar QRIS");
    }
  };

  return (
    <ModalShell
      title="QRIS Studio"
      subtitle="Upload gambar QRIS atau tempel payload EMVCo. Kamu bisa tambah nominal dinamis dan CRC-16 dihitung ulang otomatis oleh Rust WASM."
      maxWidth={540}
      onClose={onClose}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="qd-pill"
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={14} />
            Upload gambar QRIS
          </button>
          <button
            type="button"
            className="qd-pill-soft"
            style={{ padding: "7px 12px", borderRadius: 999 }}
            onClick={() => getSampleQris().then(setRaw)}
          >
            <RefreshCw size={13} />
            Pakai contoh QRIS
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            style={{ display: "none" }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleUpload(f);
              e.target.value = "";
            }}
          />
        </div>

        <textarea
          rows={3}
          className="font-mono"
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          placeholder="000201010211..."
          style={{
            width: "100%",
            border: "1.5px solid var(--border)",
            borderRadius: 11,
            padding: 10,
            fontSize: 12,
          }}
        />

        {error && (
          <div
            style={{
              background: "#ffe4e6",
              border: "1.5px solid #b42323",
              borderRadius: 10,
              padding: "8px 10px",
              fontSize: 12.5,
              color: "#7f1d1d",
              fontWeight: 600,
            }}
          >
            {error}
          </div>
        )}

        {info && (
          <div
            style={{
              background: "#eafaf1",
              border: "1.6px solid var(--ink)",
              borderRadius: 12,
              padding: "11px 14px",
              display: "flex",
              flexDirection: "column",
              gap: 4,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <strong style={{ fontSize: 14.5 }}>{info.merchant_name}</strong>
              <div style={{ display: "flex", gap: 6 }}>
                <span
                  style={{
                    background: info.is_dynamic ? "var(--yellow)" : "#dbeafe",
                    border: "1.2px solid var(--ink)",
                    borderRadius: 999,
                    padding: "2px 8px",
                    fontSize: 10.5,
                    fontWeight: 700,
                  }}
                >
                  {info.is_dynamic ? "DINAMIS" : "STATIS"}
                </span>
                <span
                  className="font-mono"
                  style={{
                    background: info.crc_valid ? "var(--pass-bg)" : "#fecaca",
                    border: "1.2px solid var(--ink)",
                    borderRadius: 999,
                    padding: "2px 8px",
                    fontSize: 10.5,
                    fontWeight: 700,
                  }}
                >
                  CRC {info.crc} {info.crc_valid ? "✓" : "✗"}
                </span>
              </div>
            </div>
            <div style={{ fontSize: 12, color: "#3d3a45" }}>
              {info.merchant_city} · {info.acquirer || "QRIS Nasional"}
            </div>
            {info.nmid && (
              <div className="font-mono" style={{ fontSize: 11.5, color: "#0f6b45" }}>
                NMID: {info.nmid}
              </div>
            )}
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          <label style={{ fontSize: 12, fontWeight: 700 }}>
            Nominal (Rp)
            <input
              type="number"
              min={0}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Statis"
              style={{
                width: "100%",
                marginTop: 4,
                border: "1.5px solid var(--border)",
                borderRadius: 10,
                padding: "7px 9px",
                fontSize: 13,
              }}
            />
          </label>
          <label style={{ fontSize: 12, fontWeight: 700 }}>
            Biaya / tip
            <select
              value={feeType}
              onChange={(e) => setFeeType(e.target.value as typeof feeType)}
              style={{
                width: "100%",
                marginTop: 4,
                border: "1.5px solid var(--border)",
                borderRadius: 10,
                padding: "7px 9px",
                fontSize: 13,
                background: "#fff",
              }}
            >
              <option value="none">Tidak ada</option>
              <option value="fixed">Tetap (Rp)</option>
              <option value="percent">Persen (%)</option>
            </select>
          </label>
          <label style={{ fontSize: 12, fontWeight: 700 }}>
            Nilai biaya
            <input
              type="number"
              min={0}
              step="0.1"
              disabled={feeType === "none"}
              value={feeVal}
              onChange={(e) => setFeeVal(e.target.value)}
              placeholder="0"
              style={{
                width: "100%",
                marginTop: 4,
                border: "1.5px solid var(--border)",
                borderRadius: 10,
                padding: "7px 9px",
                fontSize: 13,
                opacity: feeType === "none" ? 0.45 : 1,
              }}
            />
          </label>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 6 }}>
          <button type="button" className="qd-pill" onClick={onClose}>
            Tutup
          </button>
          <button
            type="button"
            className="qd-pill"
            disabled={!output}
            style={{
              background: "var(--ink)",
              color: "#fff",
              opacity: output ? 1 : 0.4,
            }}
            onClick={() => {
              if (output) {
                onApply(output);
                onClose();
              }
            }}
          >
            Pakai di QR
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
