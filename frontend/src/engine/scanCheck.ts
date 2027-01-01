import jsQR from "jsqr";
import { decodeWithZxing } from "./importQr";

export interface SingleScanResult {
  id: string;
  engine: "jsQR" | "ZXing" | "Grid";
  label: string;
  passed: boolean;
  decoded: string | null;
}

export interface ScanCheckSummary {
  passedCount: number;
  total: number;
  allPassed: boolean;
  results: SingleScanResult[];
}

function sampleCanvas(
  source: HTMLCanvasElement,
  size: number,
  rotateDeg = 0
): ImageData {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size, size);
  if (rotateDeg !== 0) {
    ctx.translate(size / 2, size / 2);
    ctx.rotate((rotateDeg * Math.PI) / 180);
    ctx.drawImage(source, -size / 2, -size / 2, size, size);
  } else {
    ctx.drawImage(source, 0, 0, size, size);
  }
  return ctx.getImageData(0, 0, size, size);
}

function checkCellCenters(
  sourceCanvas: HTMLCanvasElement,
  modules: number[],
  gridSize: number,
  mustMatchMask?: Uint8Array | number[],
  repairMask?: Uint8Array | number[],
  quietModules = 2
): boolean {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  const data = sourceCanvas.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, w, h).data;
  const total = gridSize + quietModules * 2;
  const scale = w / total;

  const qx = Math.floor(scale * 0.5);
  const qy = Math.floor(scale * 0.5);
  const qo = (qy * w + qx) * 4;
  const bgLum = (data[qo] * 0.2126 + data[qo + 1] * 0.7152 + data[qo + 2] * 0.0722) / 255;

  let criticalMismatches = 0;
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const idx = y * gridSize + x;
      const isCritical =
        (mustMatchMask && mustMatchMask[idx] === 1) ||
        (repairMask && repairMask[idx] === 1);
      if (!isCritical && (mustMatchMask || repairMask)) continue;

      const px = Math.min(w - 1, Math.floor((quietModules + x + 0.5) * scale));
      const py = Math.min(h - 1, Math.floor((quietModules + y + 0.5) * scale));
      const o = (py * w + px) * 4;
      const lum = (data[o] * 0.2126 + data[o + 1] * 0.7152 + data[o + 2] * 0.0722) / 255;
      const isDark = lum < bgLum * 0.62;
      const expectedDark = modules[idx] === 1;
      if (isDark !== expectedDark) {
        criticalMismatches++;
      }
    }
  }
  return criticalMismatches <= 2;
}

export function runScanChecks(
  sourceCanvas: HTMLCanvasElement,
  expectedPayload: string,
  sourceGrid?: {
    modules: number[];
    size: number;
    mustMatchMask?: Uint8Array | number[];
    repairMask?: Uint8Array | number[];
    quietModules?: number;
  }
): ScanCheckSummary {
  const target = expectedPayload.trim();
  const img640 = sampleCanvas(sourceCanvas, 640);
  const img456 = sampleCanvas(sourceCanvas, 456, 180); // upside down
  const img375 = sampleCanvas(sourceCanvas, 375);
  const img308 = sampleCanvas(sourceCanvas, 308);

  const runJsQr = (id: string, label: string, img: ImageData): SingleScanResult => {
    const res = jsQR(img.data, img.width, img.height, {
      inversionAttempts: "dontInvert",
    });
    const decoded = res?.data ?? null;
    return {
      id,
      engine: "jsQR",
      label,
      passed: decoded === target,
      decoded,
    };
  };

  const runZxing = (id: string, label: string, img: ImageData): SingleScanResult => {
    const decoded = decodeWithZxing(img);
    return {
      id,
      engine: "ZXing",
      label,
      passed: decoded === target,
      decoded,
    };
  };

  const results: SingleScanResult[] = [
    runJsQr("jsqr-640", "jsQR · Resolusi 640px", img640),
    runJsQr("jsqr-375", "jsQR · Resolusi 375px", img375),
    runZxing("zxing-640", "ZXing · Resolusi 640px", img640),
    runZxing("zxing-308", "ZXing · Resolusi 308px", img308),
    runZxing("zxing-180", "ZXing · Terbalik 180° (456px)", img456),
    {
      id: "cell-center",
      engine: "Grid",
      label: "Cell-center grid match",
      passed: sourceGrid
        ? checkCellCenters(
            sourceCanvas,
            sourceGrid.modules,
            sourceGrid.size,
            sourceGrid.mustMatchMask,
            sourceGrid.repairMask,
            sourceGrid.quietModules ?? 4
          )
        : true,
      decoded: sourceGrid ? "Grid cocok" : null,
    },
  ];

  const passedCount = results.filter((r) => r.passed).length;
  return {
    passedCount,
    total: results.length,
    allPassed: passedCount === results.length,
    results,
  };
}
