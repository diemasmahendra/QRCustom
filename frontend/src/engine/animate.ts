import { GIFEncoder, applyPalette, quantize } from "gifenc";
import type { DesignState } from "../state/design";
import { renderArtQrToCanvas, type ArtBuildResult } from "./artQr";

function timelineAt(tSec: number, includeGrid: boolean) {
  const drawEnd = 5.0;
  const gridEnd = includeGrid ? 7.0 : 5.0;
  const modProg = Math.min(1, tSec / 2.8);
  const artProg = Math.max(0, Math.min(1, (tSec - 1.6) / 3.0));
  const gridProg = includeGrid
    ? tSec < drawEnd
      ? 0
      : tSec < gridEnd
        ? Math.sin(((tSec - drawEnd) / 2.0) * Math.PI)
        : 0
    : 0;
  return { modProg, artProg, gridProg };
}

export function startLiveReplay(
  canvas: HTMLCanvasElement,
  result: ArtBuildResult,
  design: DesignState,
  includeGrid: boolean,
  targetPx: number,
  onDone?: () => void
): () => void {
  let rafId = 0;
  const start = performance.now();
  const totalSec = includeGrid ? 7.0 : 5.0;

  const tick = (now: number) => {
    const tSec = (now - start) / 1000;
    if (tSec >= totalSec) {
      renderArtQrToCanvas(canvas, result, design, targetPx, "qr", {
        moduleRevealProgress: 1,
        artRevealProgress: 1,
        gridRevealProgress: includeGrid ? 0 : 0,
      });
      onDone?.();
      return;
    }
    const { modProg, artProg, gridProg } = timelineAt(tSec, includeGrid);
    renderArtQrToCanvas(canvas, result, design, targetPx, "qr", {
      moduleRevealProgress: modProg,
      artRevealProgress: artProg,
      gridRevealProgress: gridProg,
    });
    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(rafId);
}

export async function exportGifBlob(
  result: ArtBuildResult,
  design: DesignState,
  includeGrid: boolean,
  onProgress?: (pct: number) => void
): Promise<Blob> {
  const size = 640;
  const fps = 12;
  const totalSec = includeGrid ? 10 : 8;
  const frames = totalSec * fps;
  const delayMs = Math.round(1000 / fps);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const gif = GIFEncoder();

  for (let f = 0; f < frames; f++) {
    const tSec = f / fps;
    const { modProg, artProg, gridProg } = timelineAt(tSec, includeGrid);
    renderArtQrToCanvas(canvas, result, design, size, "qr", {
      moduleRevealProgress: modProg,
      artRevealProgress: artProg,
      gridRevealProgress: gridProg,
    });
    const { data } = ctx.getImageData(0, 0, size, size);
    const palette = quantize(data, 128);
    const index = applyPalette(data, palette);
    gif.writeFrame(index, size, size, {
      palette,
      delay: f === frames - 1 ? 1500 : delayMs,
    });
    if (f % 4 === 0) {
      onProgress?.(Math.round(((f + 1) / frames) * 100));
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  gif.finish();
  onProgress?.(100);
  return new Blob([gif.bytes() as Uint8Array<ArrayBuffer>], { type: "image/gif" });
}

export async function exportVideoBlob(
  result: ArtBuildResult,
  design: DesignState,
  includeGrid: boolean,
  onProgress?: (pct: number) => void
): Promise<{ blob: Blob; ext: "mp4" | "webm" }> {
  const size = 1080;
  const fps = 30;
  const totalSec = includeGrid ? 10 : 8;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const preferTypes = [
    "video/mp4;codecs=avc1",
    "video/mp4",
    "video/webm;codecs=vp9",
    "video/webm",
  ];
  const mimeType =
    preferTypes.find((t) =>
      typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t)
    ) ?? "video/webm";
  const ext: "mp4" | "webm" = mimeType.includes("mp4") ? "mp4" : "webm";

  const stream = canvas.captureStream(fps);
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 4_000_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data);
  };

  const done = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
  });

  recorder.start();
  const start = performance.now();
  await new Promise<void>((resolve) => {
    const tick = (now: number) => {
      const tSec = (now - start) / 1000;
      const clamped = Math.min(totalSec, tSec);
      const { modProg, artProg, gridProg } = timelineAt(clamped, includeGrid);
      renderArtQrToCanvas(canvas, result, design, size, "qr", {
        moduleRevealProgress: modProg,
        artRevealProgress: artProg,
        gridRevealProgress: gridProg,
      });
      onProgress?.(Math.min(99, Math.round((clamped / totalSec) * 100)));
      if (tSec >= totalSec) {
        resolve();
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  recorder.stop();
  const blob = await done;
  onProgress?.(100);
  return { blob, ext };
}
