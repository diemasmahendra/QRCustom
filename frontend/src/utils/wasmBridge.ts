import type { EcLevel, QrMatrix, QrisInfo, ScannabilityReport } from "../types";

export interface ArtQr {
  size: number;
  version: number;
  ec_level: EcLevel;
  mask: number;
  modules: number[];
  function_mask: number[];
  codeword_map: number[];
  codeword_kind: number[];
  codeword_block: number[];
  block_budget: number[];
}

type WasmModule = typeof import("../wasm/qr_wasm");

let wasmModPromise: Promise<WasmModule | null> | null = null;

async function getWasm(): Promise<WasmModule | null> {
  if (!wasmModPromise) {
    wasmModPromise = (async () => {
      try {
        const mod = await import("../wasm/qr_wasm");
        await mod.default();
        return mod;
      } catch (err) {
        console.warn("WASM init failed:", err);
        return null;
      }
    })();
  }
  return wasmModPromise;
}

export async function isWasmReady(): Promise<boolean> {
  const mod = await getWasm();
  return mod !== null;
}

export async function generateArtQr(
  data: string,
  minVersion = 4
): Promise<ArtQr> {
  const wasm = await getWasm();
  if (!wasm) throw new Error("Engine Rust WASM belum siap");
  return wasm.wasm_generate_art_qr(data, minVersion) as ArtQr;
}

export async function planRepairs(
  data: string,
  minVersion: number,
  conflicts: Uint8Array,
  priority: Uint8Array,
  margin: number
): Promise<Uint8Array> {
  const wasm = await getWasm();
  if (!wasm) throw new Error("Engine Rust WASM belum siap");
  return wasm.wasm_plan_repairs(data, minVersion, conflicts, priority, margin);
}

export async function artQrFromMatrix(
  modules: number[],
  size: number
): Promise<ArtQr> {
  const wasm = await getWasm();
  if (!wasm) throw new Error("Engine Rust WASM belum siap");
  return wasm.wasm_art_qr_from_matrix(new Uint8Array(modules), size) as ArtQr;
}

export async function planRepairsForMatrix(
  modules: number[],
  size: number,
  conflicts: Uint8Array,
  priority: Uint8Array,
  margin: number
): Promise<Uint8Array> {
  const wasm = await getWasm();
  if (!wasm) throw new Error("Engine Rust WASM belum siap");
  return wasm.wasm_plan_repairs_for_matrix(
    new Uint8Array(modules),
    size,
    conflicts,
    priority,
    margin
  );
}

export async function generateQrMatrix(
  data: string,
  ecLevel: EcLevel
): Promise<QrMatrix> {
  const wasm = await getWasm();
  if (wasm) {
    return wasm.wasm_generate_qr(data, ecLevel) as QrMatrix;
  }
  const res = await fetch("/api/qr/matrix", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data, ec_level: ecLevel }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Failed to generate QR");
  return json;
}

export async function parseQris(raw: string): Promise<QrisInfo> {
  const wasm = await getWasm();
  if (wasm) {
    return wasm.wasm_parse_qris(raw) as QrisInfo;
  }
  const res = await fetch("/api/qris/parse", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ raw }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Invalid QRIS");
  return json;
}

export async function buildQris(
  raw: string,
  amount?: number | null,
  feeType?: "fixed" | "percent" | null,
  feeValue?: number | null
): Promise<string> {
  const wasm = await getWasm();
  if (wasm) {
    return wasm.wasm_build_qris(
      raw,
      amount && amount > 0 ? BigInt(Math.round(amount)) : undefined,
      feeType ?? undefined,
      feeValue ?? undefined
    );
  }
  const fee =
    feeType === "fixed" && feeValue
      ? { type: "fixed", amount: Math.round(feeValue) }
      : feeType === "percent" && feeValue
        ? { type: "percent", percent: feeValue }
        : null;

  const res = await fetch("/api/qris/convert", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      raw,
      amount: amount && amount > 0 ? Math.round(amount) : null,
      fee,
    }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Failed to build QRIS");
  return json.payload;
}

export async function assessScannability(
  fgHex: string,
  bgHex: string
): Promise<ScannabilityReport> {
  const wasm = await getWasm();
  if (wasm) {
    return wasm.wasm_assess_scannability(fgHex, bgHex) as ScannabilityReport;
  }
  const res = await fetch("/api/scannability", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fg_hex: fgHex, bg_hex: bgHex }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Failed to assess scannability");
  return json;
}

export async function getSampleQris(): Promise<string> {
  const wasm = await getWasm();
  if (wasm) {
    return wasm.wasm_sample_qris();
  }
  return "00020101021126610014COM.GO-JEK.WWW01189360091430000012340215ID10200123456780303UMI51440014ID.CO.QRIS.WWW0215ID10200123456780303UMI5204549953033605802ID5914KOPI NUSANTARA6015JAKARTA SELATAN61051219063042E5B";
}
