import jsQR from "jsqr";
import {
  BarcodeFormat,
  BinaryBitmap,
  DecodeHintType,
  HybridBinarizer,
  QRCodeReader,
  RGBLuminanceSource,
} from "@zxing/library";
import Detector from "@zxing/library/esm/core/qrcode/detector/Detector";

export interface ImportedQrResult {
  text: string;
  originalGrid: { modules: number[]; size: number } | null;
}

function buildLuminanceSource(imageData: ImageData): RGBLuminanceSource {
  const { data, width, height } = imageData;
  const len = width * height;
  const luminances = new Uint8ClampedArray(len);
  for (let i = 0; i < len; i++) {
    const o = i * 4;
    luminances[i] = (data[o] + data[o + 1] + data[o + 1] + data[o + 2]) >> 2;
  }
  return new RGBLuminanceSource(luminances, width, height);
}

export function decodeWithZxing(imageData: ImageData): string | null {
  try {
    const source = buildLuminanceSource(imageData);
    const bitmap = new BinaryBitmap(new HybridBinarizer(source));
    const hints = new Map();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE]);
    hints.set(DecodeHintType.TRY_HARDER, true);
    const reader = new QRCodeReader();
    const res = reader.decode(bitmap, hints);
    return res.getText();
  } catch {
    return null;
  }
}

function extractOriginalGrid(imageData: ImageData): { modules: number[]; size: number } | null {
  try {
    const source = buildLuminanceSource(imageData);
    const bitmap = new BinaryBitmap(new HybridBinarizer(source));
    const matrix = bitmap.getBlackMatrix();
    const hints = new Map();
    hints.set(DecodeHintType.TRY_HARDER, true);
    const detected = new Detector(matrix).detect(hints);
    const bits = detected.getBits();
    const size = bits.getWidth();
    if (size < 21 || size > 97 || (size - 17) % 4 !== 0) return null;
    const modules = new Array<number>(size * size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        modules[y * size + x] = bits.get(x, y) ? 1 : 0;
      }
    }
    return { modules, size };
  } catch {
    return null;
  }
}

export async function decodeQrImageDetailed(file: File): Promise<ImportedQrResult> {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    throw new Error("Format tidak didukung. Gunakan PNG, JPEG, atau WebP.");
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Ukuran file maksimal 10 MB.");
  }

  const url = URL.createObjectURL(file);
  const img = new Image();
  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Gagal memuat gambar."));
      img.src = url;
    });

    const maxSide = 1400;
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Canvas context tidak tersedia.");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const imageData = ctx.getImageData(0, 0, w, h);

    const jsqrRes = jsQR(imageData.data, w, h, { inversionAttempts: "attemptBoth" });
    const zxingRes = jsqrRes?.data ? null : decodeWithZxing(imageData);
    const text = jsqrRes?.data ?? zxingRes;
    if (!text) {
      throw new Error("QR Code tidak terdeteksi pada gambar tersebut.");
    }

    const originalGrid = extractOriginalGrid(imageData);
    return { text, originalGrid };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function decodeQrImageFile(file: File): Promise<string> {
  const res = await decodeQrImageDetailed(file);
  return res.text;
}
