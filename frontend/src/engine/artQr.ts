import { getCharacter, loadCharacterCutout } from "../assets/characters";
import { DOODLES, THEME_DOODLES } from "../assets/doodles";
import { DOODLE_SKETCHES, MARKER_ICONS } from "../assets/markerArt";
import { HAND_FONTS, type DesignState } from "../state/design";
import {
  artQrFromMatrix,
  generateArtQr,
  generateQrMatrix,
  planRepairs,
  planRepairsForMatrix,
  type ArtQr,
} from "../utils/wasmBridge";
import { runScanChecks, type ScanCheckSummary } from "./scanCheck";

export const QUIET_MODULES = 2;

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashCoord(x: number, y: number): number {
  let h = x * 374761393 + y * 668265263;
  h = (h ^ (h >> 13)) * 1274126177;
  return (h ^ (h >> 16)) >>> 0;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

function relLuminance(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PlacedDoodle {
  id: string;
  x: number;
  y: number;
  size: number;
  rot: number;
}

export interface ArtLayout {
  charBox: RectBox | null;
  handBox: RectBox | null;
  handFontPx: number;
  handFontFamily: string;
  handFontWeight: number;
  doodles: PlacedDoodle[];
}

export interface ArtBuildResult {
  art: ArtQr;
  isPlainFallback: boolean;
  plainNotice?: string;
  layout: ArtLayout;
  conflicts: Uint8Array;
  priority: Uint8Array;
  omitMask: Uint8Array;
  repair: Uint8Array;
  margin: number;
  glyphScale: number;
  scan: ScanCheckSummary;
  charCanvas: HTMLCanvasElement | null;
}

// Alignment pattern center positions per QR version (ISO 18004)
const ALIGN_CENTERS: Record<number, number[]> = {
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
  11: [6, 30, 54],
  12: [6, 32, 58],
  13: [6, 34, 62],
  14: [6, 26, 46, 66],
  15: [6, 26, 48, 70],
  16: [6, 26, 50, 74],
  17: [6, 30, 54, 78],
  18: [6, 30, 56, 82],
  19: [6, 30, 58, 86],
  20: [6, 34, 62, 90],
};

function getAlignmentCenters(version: number): [number, number][] {
  const pos = ALIGN_CENTERS[version];
  if (!pos) return [];
  const last = pos.length - 1;
  const out: [number, number][] = [];
  for (let i = 0; i < pos.length; i++) {
    for (let j = 0; j < pos.length; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) {
        continue;
      }
      out.push([pos[i], pos[j]]);
    }
  }
  return out;
}

function getFinderZones(n: number): RectBox[] {
  return [
    { x: 0, y: 0, w: 8, h: 8 },
    { x: n - 8, y: 0, w: 8, h: 8 },
    { x: 0, y: n - 8, w: 8, h: 8 },
  ];
}

function boxesOverlap(a: RectBox, b: RectBox, pad = 0.25): boolean {
  return !(
    a.x + a.w + pad <= b.x ||
    b.x + b.w + pad <= a.x ||
    a.y + a.h + pad <= b.y ||
    b.y + b.h + pad <= a.y
  );
}

function isInsideFinder(x: number, y: number, n: number): boolean {
  return (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
}

function isInsideAlignment(x: number, y: number, aligns: [number, number][]): boolean {
  for (const [ax, ay] of aligns) {
    if (Math.abs(x - ax) <= 2 && Math.abs(y - ay) <= 2) return true;
  }
  return false;
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export async function ensureFontsLoaded(design: DesignState): Promise<void> {
  if (!design.handOn || !design.handText.trim()) return;
  const f = HAND_FONTS.find((h) => h.id === design.handFont) ?? HAND_FONTS[0];
  try {
    await document.fonts.load(`${f.weight} 48px ${f.family}`);
  } catch {
    // ignore font load errors
  }
}

export function computeLayout(
  n: number,
  version: number,
  design: DesignState,
  isPlainFallback: boolean
): ArtLayout {
  if (isPlainFallback) {
    return {
      charBox: null,
      handBox: null,
      handFontPx: 1,
      handFontFamily: HAND_FONTS[0].family,
      handFontWeight: HAND_FONTS[0].weight,
      doodles: [],
    };
  }

  const aligns = getAlignmentCenters(version);
  const protectedZones: RectBox[] = [
    ...getFinderZones(n),
    ...aligns.map(([ax, ay]) => ({ x: ax - 2.5, y: ay - 2.5, w: 5, h: 5 })),
  ];

  // Adaptive non-overlapping character placement across any QR version (V1..V20)
  let charBox: RectBox | null = null;
  if (design.characterOn) {
    const desiredSide = Math.min(n * 0.44, 0.40 * n * (design.charSize / 100));

    if (design.charX === 0 && design.charY === 0) {
      // Candidate (cx, bottomY) anchors: center-bottom, mid-center, left-gap, right-gap
      const candidates: [number, number][] = [
        [n / 2, n - 0.5],
        [n / 2, n * 0.84],
        [n / 2, n * 0.72],
        [n * 0.34, n - 0.5],
        [n * 0.66, n - 0.5],
        [n * 0.34, n * 0.78],
        [n * 0.66, n * 0.78],
      ];

      // Also add exact clearance just above any bottom-center alignment
      for (const [ax, ay] of aligns) {
        if (Math.abs(ax - n / 2) < n * 0.2 && ay > n * 0.65) {
          candidates.unshift([n / 2, ay - 2.7]);
        }
      }

      let bestBox: RectBox | null = null;
      let bestScore = -1;

      for (const [cx, bottomY] of candidates) {
        // Binary search max side at this anchor that has zero overlap with protectedZones
        let lo = Math.max(6, n * 0.16);
        let hi = desiredSide;
        let fitSide = 0;

        for (let iter = 0; iter < 10; iter++) {
          const mid = (lo + hi) / 2;
          const x = Math.max(0.5, Math.min(n - mid - 0.5, cx - mid / 2));
          const y = Math.max(8.3, Math.min(n - mid - 0.4, bottomY - mid));
          const testBox: RectBox = { x, y, w: mid, h: mid };
          const collides = protectedZones.some((pz) => boxesOverlap(testBox, pz, 0.25));
          if (!collides) {
            fitSide = mid;
            lo = mid;
          } else {
            hi = mid;
          }
        }

        if (fitSide > 0) {
          const centerBonus = 1 - Math.abs(cx - n / 2) / n * 0.15;
          const score = fitSide * centerBonus;
          if (score > bestScore) {
            bestScore = score;
            const x = Math.max(0.5, Math.min(n - fitSide - 0.5, cx - fitSide / 2));
            const y = Math.max(8.3, Math.min(n - fitSide - 0.4, bottomY - fitSide));
            bestBox = { x, y, w: fitSide, h: fitSide };
          }
        }
      }

      if (bestBox) {
        charBox = bestBox;
      } else {
        const fallbackSide = Math.min(desiredSide, n * 0.24);
        charBox = {
          x: Math.max(8.4, (n - fallbackSide) / 2),
          y: Math.max(8.4, n - fallbackSide - 0.6),
          w: fallbackSide,
          h: fallbackSide,
        };
      }
    } else {
      let x = (n - desiredSide) / 2 + (design.charX / 100) * (n * 0.45);
      let y = n - 0.5 - desiredSide + (design.charY / 100) * (n * 0.45);
      x = Math.max(0.4, Math.min(n - desiredSide - 0.4, x));
      y = Math.max(0.4, Math.min(n - desiredSide - 0.2, y));
      charBox = { x, y, w: desiredSide, h: desiredSide };
    }
  }

  const fontDef = HAND_FONTS.find((h) => h.id === design.handFont) ?? HAND_FONTS[0];
  let handBox: RectBox | null = null;
  let handFontPx = 2;

  if (design.handOn && design.handText.trim()) {
    const boxW = 0.64 * n;
    const boxH = 0.15 * n;
    const cx = n / 2;
    const minCyBelowTopFinders = 8.4 + boxH / 2;
    const candidateCys = [0.22 * n, 0.31 * n, 0.39 * n, 0.46 * n];
    let chosenCy = Math.max(0.31 * n, minCyBelowTopFinders);

    for (const cyTry of candidateCys) {
      if (cyTry < minCyBelowTopFinders) continue;
      const testHand: RectBox = { x: cx - boxW / 2, y: cyTry - boxH / 2, w: boxW, h: boxH };
      const hitsChar = charBox ? boxesOverlap(testHand, charBox, 0.4) : false;
      const hitsAlign = aligns.some(([ax, ay]) =>
        boxesOverlap(testHand, { x: ax - 2.5, y: ay - 2.5, w: 5, h: 5 }, 0.25)
      );
      if (!hitsChar && !hitsAlign) {
        chosenCy = cyTry;
        break;
      }
    }

    if (charBox && chosenCy + boxH / 2 > charBox.y - 0.4) {
      chosenCy = Math.max(minCyBelowTopFinders, charBox.y - boxH * 0.6);
    }

    handBox = { x: cx - boxW / 2, y: chosenCy - boxH / 2, w: boxW, h: boxH };

    // Binary search font size (in module units scaled by 100 for precision)
    const measureCanvas = document.createElement("canvas");
    const mctx = measureCanvas.getContext("2d")!;
    let lo = 1.0;
    let hi = boxH * 1.45;
    for (let iter = 0; iter < 12; iter++) {
      const mid = (lo + hi) / 2;
      mctx.font = `${fontDef.weight} ${mid * 10}px ${fontDef.family}`;
      const metrics = mctx.measureText(design.handText.trim());
      const textW = metrics.width / 10;
      const textH = mid * 1.05;
      if (textW <= boxW * 0.96 && textH <= boxH * 0.98) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    handFontPx = lo;
  }

  const doodles: PlacedDoodle[] = [];
  if (design.doodlesOn) {
    const rawCount =
      design.doodleDensity === "few" ? 3 : design.doodleDensity === "some" ? 6 : 10;
    const count = n <= 25 ? Math.min(rawCount, 4) : n <= 29 ? Math.min(rawCount, 6) : rawCount;
    const charDef = getCharacter(design.characterId);
    const themeKey =
      design.doodleThemeOverride === "Romantic" ? "Romantic" : charDef.theme;
    const pool = THEME_DOODLES[themeKey];
    const rng = mulberry32(design.doodleSeed);
    const blockers: RectBox[] = [...getFinderZones(n)];
    if (charBox) blockers.push(charBox);
    if (handBox) blockers.push({ x: handBox.x, y: handBox.y, w: handBox.w, h: handBox.h });
    for (const [ax, ay] of getAlignmentCenters(version)) {
      blockers.push({ x: ax - 2.4, y: ay - 2.4, w: 4.8, h: 4.8 });
    }

    const placedBoxes: RectBox[] = [];
    for (let i = 0; i < count; i++) {
      const id = pool[i % pool.length];
      let placed = false;
      for (let attempt = 0; attempt < 90; attempt++) {
        const size = n * (0.09 + rng() * 0.032);
        const x = 0.6 + rng() * (n - size - 1.2);
        const y = 0.6 + rng() * (n - size - 1.2);
        const box = { x, y, w: size, h: size };
        if (
          blockers.some((b) => boxesOverlap(box, b, 0.35)) ||
          placedBoxes.some((b) => boxesOverlap(box, b, 0.4))
        ) {
          continue;
        }
        doodles.push({
          id,
          x,
          y,
          size,
          rot: (rng() - 0.5) * 0.52, // ~ ±15 deg
        });
        placedBoxes.push(box);
        placed = true;
        break;
      }
      if (!placed) {
        // Skip gently if space is tight
      }
    }
  }

  return {
    charBox,
    handBox,
    handFontPx,
    handFontFamily: fontDef.family,
    handFontWeight: fontDef.weight,
    doodles,
  };
}

function clipOutProtectedZones(
  ctx: CanvasRenderingContext2D,
  n: number,
  version: number,
  scale: number
) {
  ctx.beginPath();
  ctx.rect(0, 0, n * scale, n * scale);
  // Cut out 3 finder zones (8x8 including separator)
  for (const fz of getFinderZones(n)) {
    ctx.rect(fz.x * scale, fz.y * scale, fz.w * scale, fz.h * scale);
  }
  // Cut out alignment patterns (5x5)
  for (const [ax, ay] of getAlignmentCenters(version)) {
    ctx.rect((ax - 2.2) * scale, (ay - 2.2) * scale, 4.4 * scale, 4.4 * scale);
  }
  ctx.clip("evenodd");
}

function drawDoodleOnCtx(
  ctx: CanvasRenderingContext2D,
  d: PlacedDoodle,
  doodleIdx: number,
  scale: number,
  ink: string,
  moduleStyle: DesignState["moduleStyle"]
) {
  ctx.save();
  const cx = (d.x + d.size / 2) * scale;
  const cy = (d.y + d.size / 2) * scale;
  ctx.translate(cx, cy);
  ctx.rotate(d.rot);
  const s = (d.size * scale) / 24;
  ctx.scale(s, s);
  ctx.translate(-12, -12);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (moduleStyle === "marker") {
    const sk = DOODLE_SKETCHES[doodleIdx % DOODLE_SKETCHES.length];
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    for (const st of sk.strokes) {
      ctx.lineWidth = st.width ?? 2.0;
      ctx.stroke(new Path2D(st.d));
    }
    if (sk.dots) {
      for (const dt of sk.dots) {
        ctx.beginPath();
        ctx.arc(dt.x, dt.y, dt.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  if (moduleStyle === "icons") {
    const ic = MARKER_ICONS[doodleIdx % MARKER_ICONS.length];
    ctx.save();
    ctx.translate(0.7, 0.65);
    ctx.fillStyle = "#ffd97a";
    for (const td of ic.tints) {
      ctx.fill(new Path2D(td));
    }
    ctx.restore();
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    for (const st of ic.strokes) {
      ctx.lineWidth = st.width ?? 2.3;
      ctx.stroke(new Path2D(st.d));
    }
    if (ic.dots) {
      for (const dt of ic.dots) {
        ctx.beginPath();
        ctx.arc(dt.x, dt.y, dt.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  const def = DOODLES[d.id];
  if (!def) {
    ctx.restore();
    return;
  }

  for (const p of def.paths) {
    const path = new Path2D(p.d);
    if (p.fill) {
      ctx.fillStyle = p.fill;
      ctx.fill(path);
    }
    if (p.stroke) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = p.strokeWidth ?? 1.85;
      ctx.stroke(path);
    }
  }
  ctx.restore();
}

function createLayerCanvas(
  n: number,
  version: number,
  scale: number,
  drawFn: (ctx: CanvasRenderingContext2D) => void
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.ceil(n * scale);
  c.height = Math.ceil(n * scale);
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.save();
  clipOutProtectedZones(ctx, n, version, scale);
  drawFn(ctx);
  ctx.restore();
  return c;
}

function renderArtLayers(
  n: number,
  version: number,
  scale: number,
  design: DesignState,
  layout: ArtLayout,
  charCanvas: HTMLCanvasElement | null
): {
  doodleLayer: HTMLCanvasElement;
  handLayer: HTMLCanvasElement;
  charLayer: HTMLCanvasElement;
} {
  const doodleLayer = createLayerCanvas(n, version, scale, (ctx) => {
    layout.doodles.forEach((d, idx) => {
      drawDoodleOnCtx(ctx, d, idx, scale, design.ink, design.moduleStyle);
    });
  });

  const handLayer = createLayerCanvas(n, version, scale, (ctx) => {
    if (!layout.handBox || !design.handText.trim()) return;
    const { x, y, w, h } = layout.handBox;
    ctx.font = `${layout.handFontWeight} ${layout.handFontPx * scale}px ${layout.handFontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(3, scale * 0.78);
    ctx.strokeStyle = design.paper;
    ctx.strokeText(design.handText.trim(), (x + w / 2) * scale, (y + h / 2) * scale);
    ctx.fillStyle = design.ink;
    ctx.fillText(design.handText.trim(), (x + w / 2) * scale, (y + h / 2) * scale);
  });

  const charLayer = createLayerCanvas(n, version, scale, (ctx) => {
    if (!layout.charBox || !charCanvas) return;
    const { x, y, w, h } = layout.charBox;
    // Soft paper halo around character so QR dots don't crowd the outline
    const halo = Math.max(2, scale * 0.42);
    ctx.save();
    ctx.shadowColor = design.paper;
    ctx.shadowBlur = halo;
    for (let i = 0; i < 4; i++) {
      ctx.drawImage(charCanvas, x * scale, y * scale, w * scale, h * scale);
    }
    ctx.restore();
    ctx.drawImage(charCanvas, x * scale, y * scale, w * scale, h * scale);
  });

  return { doodleLayer, handLayer, charLayer };
}

function analyzeConflicts(
  art: ArtQr,
  paperHex: string,
  layout: ArtLayout,
  doodleLayer: HTMLCanvasElement,
  handLayer: HTMLCanvasElement,
  charLayer: HTMLCanvasElement,
  scale: number
): { conflicts: Uint8Array; priority: Uint8Array; omitMask: Uint8Array } {
  const n = art.size;
  const total = n * n;
  const conflicts = new Uint8Array(total);
  const priority = new Uint8Array(total);
  const omitMask = new Uint8Array(total);

  const [pr, pg, pb] = hexToRgb(paperHex);
  const dData = doodleLayer.getContext("2d")!.getImageData(0, 0, doodleLayer.width, doodleLayer.height).data;
  const hData = handLayer.getContext("2d")!.getImageData(0, 0, handLayer.width, handLayer.height).data;
  const cData = charLayer.getContext("2d")!.getImageData(0, 0, charLayer.width, charLayer.height).data;
  const cw = doodleLayer.width;

  const isNearBox = (box: RectBox | null, mx: number, my: number, pad: number) =>
    box !== null &&
    mx + 0.5 >= box.x - pad &&
    mx + 0.5 <= box.x + box.w + pad &&
    my + 0.5 >= box.y - pad &&
    my + 0.5 <= box.y + box.h + pad;

  const sampleBox = (buf: Uint8ClampedArray, mx: number, my: number) => {
    const x0 = Math.floor((mx + 0.33) * scale);
    const x1 = Math.max(x0 + 1, Math.ceil((mx + 0.67) * scale));
    const y0 = Math.floor((my + 0.33) * scale);
    const y1 = Math.max(y0 + 1, Math.ceil((my + 0.67) * scale));
    let aSum = 0;
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    let count = 0;
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        if (x < 0 || y < 0 || x >= cw || y >= cw) continue;
        const o = (y * cw + x) * 4;
        const a = buf[o + 3] / 255;
        aSum += a;
        rSum += buf[o] * a + pr * (1 - a);
        gSum += buf[o + 1] * a + pg * (1 - a);
        bSum += buf[o + 2] * a + pb * (1 - a);
        count++;
      }
    }
    if (count === 0) return { alpha: 0, dark: false };
    const meanAlpha = aSum / count;
    const lum = relLuminance(rSum / count, gSum / count, bSum / count);
    return { alpha: meanAlpha, dark: lum < 0.5 };
  };

  for (let my = 0; my < n; my++) {
    for (let mx = 0; mx < n; mx++) {
      const idx = my * n + mx;
      const isFunc = art.function_mask[idx] !== 0;

      const modDark = art.modules[idx] === 1;
      const cS = sampleBox(cData, mx, my);
      const hS = sampleBox(hData, mx, my);
      const dS = sampleBox(dData, mx, my);

      let chosenDark: boolean | null = null;
      let chosenPrio = 0;

      if (cS.alpha >= 0.25) {
        chosenDark = cS.dark;
        chosenPrio = 4;
      } else if (hS.alpha >= 0.25) {
        chosenDark = hS.dark;
        chosenPrio = 3;
      } else if (dS.alpha >= 0.25) {
        chosenDark = dS.dark;
        chosenPrio = 2;
      }

      if (chosenDark !== null) {
        if (chosenDark !== modDark) {
          conflicts[idx] = 1;
          priority[idx] = chosenPrio;
          if (!isFunc && modDark) omitMask[idx] = 1;
        }
      } else if (!isFunc && modDark) {
        // Leave dark modules in the art halo / open space as clean paper if RS budget allows
        const inHalo =
          isNearBox(layout.charBox, mx, my, 1.4) ||
          isNearBox(layout.handBox, mx, my, 1.1);
        conflicts[idx] = 1;
        priority[idx] = inHalo ? 1 : 0;
        omitMask[idx] = 1;
      }
    }
  }

  return { conflicts, priority, omitMask };
}

function traceAsymmetricLeafPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rTL: number,
  rTR: number,
  rBR: number,
  rBL: number
) {
  ctx.beginPath();
  ctx.moveTo(x + rTL, y);
  ctx.lineTo(x + w - rTR, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rTR);
  ctx.lineTo(x + w, y + h - rBR);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rBR, y + h);
  ctx.lineTo(x + rBL, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rBL);
  ctx.lineTo(x, y + rTL);
  ctx.quadraticCurveTo(x, y, x + rTL, y);
  ctx.closePath();
}

function drawOuterFrameOnCtx(
  ctx: CanvasRenderingContext2D,
  targetPx: number,
  design: DesignState
) {
  const frame = design.frameStyle ?? "none";
  if (frame === "none") return;

  const label = (design.frameText || "SCAN ME").trim().slice(0, 22);
  const ink = design.ink;
  const paper = design.paper;
  const pad = targetPx * 0.024;
  const bw = Math.max(2, targetPx * 0.012);
  const r = targetPx * 0.036;
  const barH = targetPx * 0.088;

  ctx.save();
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = bw;

  if (frame === "phone") {
    roundedRectPath(ctx, pad, pad * 0.7, targetPx - pad * 2, targetPx - pad * 1.4, r * 1.4);
    ctx.stroke();
    // Top speaker notch
    roundedRectPath(ctx, targetPx * 0.4, pad * 1.15, targetPx * 0.2, bw * 1.4, bw);
    ctx.fill();
  } else {
    roundedRectPath(ctx, pad, pad, targetPx - pad * 2, targetPx - pad * 2, r);
    ctx.stroke();
  }

  if (label) {
    const fontPx = Math.round(barH * 0.56);
    ctx.font = `700 ${fontPx}px "Space Grotesk", "DM Sans", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const textW = Math.min(targetPx * 0.62, Math.max(targetPx * 0.32, ctx.measureText(label).width + targetPx * 0.08));
    const pillX = (targetPx - textW) / 2;

    if (frame === "top") {
      roundedRectPath(ctx, pillX, pad * 0.45, textW, barH * 0.78, r * 0.65);
      ctx.fillStyle = ink;
      ctx.fill();
      ctx.fillStyle = paper;
      ctx.fillText(label, targetPx / 2, pad * 0.45 + barH * 0.39);
    } else if (frame === "balloon") {
      const by = targetPx - pad - barH * 0.68;
      roundedRectPath(ctx, pillX, by, textW, barH * 0.74, r * 0.85);
      ctx.fillStyle = ink;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(targetPx / 2 - barH * 0.18, by + 1);
      ctx.lineTo(targetPx / 2, by - barH * 0.22);
      ctx.lineTo(targetPx / 2 + barH * 0.18, by + 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = paper;
      ctx.fillText(label, targetPx / 2, by + barH * 0.38);
    } else if (frame === "ribbon") {
      const ry = targetPx - pad - barH * 0.66;
      const rw = textW + targetPx * 0.08;
      const rx = (targetPx - rw) / 2;
      ctx.fillStyle = ink;
      ctx.fillRect(rx, ry, rw, barH * 0.72);
      ctx.fillStyle = paper;
      ctx.fillText(label, targetPx / 2, ry + barH * 0.37);
    } else {
      // bottom & phone
      const by = targetPx - pad - barH * 0.65;
      roundedRectPath(ctx, pillX, by, textW, barH * 0.76, r * 0.65);
      ctx.fillStyle = ink;
      ctx.fill();
      ctx.fillStyle = paper;
      ctx.fillText(label, targetPx / 2, by + barH * 0.39);
    }
  }

  ctx.restore();
}

function drawFinderOnCtx(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  scale: number,
  ink: string,
  paper: string,
  eyeOuter: NonNullable<DesignState["eyeOuter"]> = "rounded",
  eyeInner: NonNullable<DesignState["eyeInner"]> = "rounded"
) {
  const x = ox * scale;
  const y = oy * scale;
  const s7 = 7 * scale;
  const s5 = 5 * scale;
  const s3 = 3 * scale;

  ctx.fillStyle = ink;
  if (eyeOuter === "square") {
    ctx.fillRect(x, y, s7, s7);
    ctx.fillStyle = paper;
    ctx.fillRect(x + scale, y + scale, s5, s5);
  } else if (eyeOuter === "circle") {
    ctx.beginPath();
    ctx.arc(x + s7 / 2, y + s7 / 2, s7 / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = paper;
    ctx.beginPath();
    ctx.arc(x + s7 / 2, y + s7 / 2, s5 / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (eyeOuter === "leaf") {
    traceAsymmetricLeafPath(ctx, x, y, s7, s7, 1.55 * scale, 0.35 * scale, 1.55 * scale, 0.35 * scale);
    ctx.fill();
    ctx.fillStyle = paper;
    traceAsymmetricLeafPath(ctx, x + scale, y + scale, s5, s5, 1.1 * scale, 0.25 * scale, 1.1 * scale, 0.25 * scale);
    ctx.fill();
  } else if (eyeOuter === "drop") {
    traceAsymmetricLeafPath(ctx, x, y, s7, s7, 1.55 * scale, 1.55 * scale, 0.35 * scale, 1.55 * scale);
    ctx.fill();
    ctx.fillStyle = paper;
    traceAsymmetricLeafPath(ctx, x + scale, y + scale, s5, s5, 1.1 * scale, 1.1 * scale, 0.25 * scale, 1.1 * scale);
    ctx.fill();
  } else if (eyeOuter === "flower") {
    traceAsymmetricLeafPath(ctx, x, y, s7, s7, 1.55 * scale, 1.55 * scale, 1.55 * scale, 0.4 * scale);
    ctx.fill();
    ctx.fillStyle = paper;
    traceAsymmetricLeafPath(ctx, x + scale, y + scale, s5, s5, 1.1 * scale, 1.1 * scale, 1.1 * scale, 0.25 * scale);
    ctx.fill();
  } else {
    roundedRectPath(ctx, x, y, s7, s7, 1.55 * scale);
    ctx.fill();
    ctx.fillStyle = paper;
    roundedRectPath(ctx, x + scale, y + scale, s5, s5, 1.0 * scale);
    ctx.fill();
  }

  ctx.fillStyle = ink;
  const ix = x + 2 * scale;
  const iy = y + 2 * scale;
  const cx = x + s7 / 2;
  const cy = y + s7 / 2;
  if (eyeInner === "square") {
    ctx.fillRect(ix, iy, s3, s3);
  } else if (eyeInner === "circle") {
    ctx.beginPath();
    ctx.arc(cx, cy, s3 / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (eyeInner === "diamond") {
    ctx.beginPath();
    ctx.moveTo(cx, iy - 0.1 * scale);
    ctx.lineTo(ix + s3 + 0.1 * scale, cy);
    ctx.lineTo(cx, iy + s3 + 0.1 * scale);
    ctx.lineTo(ix - 0.1 * scale, cy);
    ctx.closePath();
    ctx.fill();
  } else if (eyeInner === "star") {
    const rOut = 1.50 * scale;
    const rIn = 1.22 * scale;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? rOut : rIn;
      const px = cx + Math.cos(ang) * r;
      const py = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (eyeInner === "heart") {
    ctx.beginPath();
    ctx.moveTo(cx, cy + 1.45 * scale);
    ctx.bezierCurveTo(cx - 1.50 * scale, cy + 0.85 * scale, cx - 1.50 * scale, cy - 1.45 * scale, cx, cy - 0.55 * scale);
    ctx.bezierCurveTo(cx + 1.50 * scale, cy - 1.45 * scale, cx + 1.50 * scale, cy + 0.85 * scale, cx, cy + 1.45 * scale);
    ctx.closePath();
    ctx.fill();
  } else {
    roundedRectPath(ctx, ix, iy, s3, s3, 0.72 * scale);
    ctx.fill();
  }
}

function drawAlignmentOnCtx(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  scale: number,
  ink: string,
  paper: string,
  moduleStyle: DesignState["moduleStyle"] = "sketch"
) {
  if (moduleStyle === "icons") {
    ctx.save();
    ctx.translate(0.28 * scale, 0.24 * scale);
    ctx.fillStyle = "#ffd97a";
    roundedRectPath(ctx, (ax - 2.3) * scale, (ay - 2.3) * scale, 5.6 * scale, 5.6 * scale, 1.5 * scale);
    ctx.fill();
    ctx.restore();
  } else if (moduleStyle === "marker") {
    ctx.save();
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1.2, scale * 0.2);
    ctx.lineCap = "round";
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo((ax + 0.5 + k * 0.95) * scale, (ay - 2.5) * scale);
      ctx.lineTo((ax + 0.5 + k * 0.95) * scale, (ay - 3.25) * scale);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((ax + 0.5 + k * 0.95) * scale, (ay + 3.5) * scale);
      ctx.lineTo((ax + 0.5 + k * 0.95) * scale, (ay + 4.25) * scale);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.fillStyle = ink;
  roundedRectPath(
    ctx,
    (ax - 2) * scale,
    (ay - 2) * scale,
    5 * scale,
    5 * scale,
    0.95 * scale
  );
  ctx.fill();

  ctx.fillStyle = paper;
  roundedRectPath(
    ctx,
    (ax - 1) * scale,
    (ay - 1) * scale,
    3 * scale,
    3 * scale,
    0.55 * scale
  );
  ctx.fill();

  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc((ax + 0.5) * scale, (ay + 0.5) * scale, 0.58 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawGlyphModule(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  glyphScale: number,
  ink: string | CanvasGradient,
  moduleStyle: DesignState["moduleStyle"] = "sketch"
) {
  const h = hashCoord(x, y);
  const cx = (x + 0.5) * scale;
  const cy = (y + 0.5) * scale;
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;

  if (glyphScale >= 1.45) {
    const sz = Math.min(1.0, 0.62 * glyphScale) * scale;
    roundedRectPath(ctx, cx - sz / 2, cy - sz / 2, sz, sz, 0.2 * scale);
    ctx.fill();
    return;
  }

  if (moduleStyle === "dots") {
    const r = Math.min(0.45, 0.36 * glyphScale) * scale;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (moduleStyle === "emote") {
    const kind = h % 12;
    if (kind === 0) {
      // Micro smiley circle
      const r = Math.min(0.45, 0.38 * glyphScale) * scale;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(cx - r * 0.32, cy - r * 0.18, r * 0.16, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.32, cy - r * 0.18, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 1) {
      // Micro heart
      const r = Math.min(0.44, 0.38 * glyphScale) * scale;
      ctx.beginPath();
      ctx.moveTo(cx, cy + r * 0.78);
      ctx.bezierCurveTo(cx - r * 1.15, cy + r * 0.1, cx - r * 0.85, cy - r * 0.85, cx, cy - r * 0.25);
      ctx.bezierCurveTo(cx + r * 0.85, cy - r * 0.85, cx + r * 1.15, cy + r * 0.1, cx, cy + r * 0.78);
      ctx.fill();
    } else if (kind === 2) {
      // Micro 4-point sparkle
      const r = Math.min(0.46, 0.42 * glyphScale) * scale;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 0.32, cy - r * 0.32);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx + r * 0.32, cy + r * 0.32);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r * 0.32, cy + r * 0.32);
      ctx.lineTo(cx - r, cy);
      ctx.lineTo(cx - r * 0.32, cy - r * 0.32);
      ctx.closePath();
      ctx.fill();
    } else {
      // Expressive rounded pill/dot
      const r = Math.min(0.44, 0.34 * glyphScale) * scale;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // "sketch" (default): organic hand-drawn marker dashes, curves & micro-dots
  const isDash = (h % 100) < 70;
  if (isDash) {
    const len = Math.min(0.92, 0.68 * glyphScale) * scale;
    const thick = Math.min(0.7, 0.3 * glyphScale) * scale;
    const angle = (((h >> 8) % 21) - 10) * (Math.PI / 180);
    const vertical = ((h >> 16) & 1) === 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle + (vertical ? Math.PI / 2 : 0));
    ctx.lineCap = "round";
    ctx.lineWidth = thick;
    ctx.beginPath();
    ctx.moveTo(-len / 2, 0);
    ctx.quadraticCurveTo(0, ((h % 3) - 1) * 0.08 * scale, len / 2, 0);
    ctx.stroke();
    ctx.restore();
  } else {
    const r = Math.min(0.44, 0.27 * glyphScale) * scale;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export type ViewMode = "qr" | "sampling" | "structure";

export function renderArtQrToCanvas(
  canvas: HTMLCanvasElement,
  result: ArtBuildResult,
  design: DesignState,
  targetPx: number,
  viewMode: ViewMode = "qr",
  options?: {
    showGrid?: boolean;
    moduleRevealProgress?: number; // 0..1
    artRevealProgress?: number; // 0..1
    gridRevealProgress?: number; // 0..1
  }
): void {
  const { art, layout, repair, omitMask, glyphScale, charCanvas } = result;
  const n = art.size;
  const totalModules = n + QUIET_MODULES * 2;
  const scale = targetPx / totalModules;

  canvas.width = targetPx;
  canvas.height = targetPx;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = design.paper;
  ctx.fillRect(0, 0, targetPx, targetPx);

  ctx.save();
  ctx.translate(QUIET_MODULES * scale, QUIET_MODULES * scale);

  const aligns = getAlignmentCenters(art.version);
  const modProg = options?.moduleRevealProgress ?? 1;
  const artProg = options?.artRevealProgress ?? 1;
  const gridProg = options?.gridRevealProgress ?? (options?.showGrid ? 1 : 0);

  if (viewMode === "structure") {
    // Structure cell role overlay
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const idx = y * n + x;
        const cw = art.codeword_map[idx];
        let color = "#d5d3d9";
        if (cw === -1) {
          color = "#b7a6ea"; // Fixed
        } else if (cw === -2) {
          color = "#c2c2cc"; // Remainder
        } else {
          const kind = art.codeword_kind[cw];
          color =
            kind === 0
              ? "#60a5fa" // Data
              : kind === 1
                ? "#4ade80" // Padding
                : "#fb923c"; // EC
        }
        ctx.fillStyle = color;
        ctx.fillRect(x * scale, y * scale, scale - 0.6, scale - 0.6);
        if (art.modules[idx] === 1) {
          ctx.fillStyle = "rgba(27,25,32,0.45)";
          ctx.beginPath();
          ctx.arc((x + 0.5) * scale, (y + 0.5) * scale, scale * 0.18, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
    return;
  }

  // Draw finders (always visible early during animation)
  const finderInk = design.eyeColor || design.ink;
  const eyeOuter = design.eyeOuter ?? "rounded";
  const eyeInner = design.eyeInner ?? "rounded";
  if (modProg > 0.02) {
    drawFinderOnCtx(ctx, 0, 0, scale, finderInk, design.paper, eyeOuter, eyeInner);
    drawFinderOnCtx(ctx, n - 7, 0, scale, finderInk, design.paper, eyeOuter, eyeInner);
    drawFinderOnCtx(ctx, 0, n - 7, scale, finderInk, design.paper, eyeOuter, eyeInner);
    for (const [ax, ay] of aligns) {
      drawAlignmentOnCtx(ctx, ax, ay, scale, design.ink, design.paper, design.moduleStyle);
    }
  }

  // Draw dark modules (data + timing + format)
  const moduleFill: string | CanvasGradient = design.ink2
    ? (() => {
        const g = ctx.createLinearGradient(0, 0, n * scale, n * scale);
        g.addColorStop(0, design.ink);
        g.addColorStop(1, design.ink2);
        return g;
      })()
    : design.ink;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (isInsideFinder(x, y, n) || isInsideAlignment(x, y, aligns)) continue;
      const idx = y * n + x;
      if (art.modules[idx] !== 1) continue;

      if (modProg < 1) {
        const order = (hashCoord(x, y) % 1000) / 1000;
        if (order > modProg) continue;
      }

      if (omitMask[idx] === 1 && repair[idx] === 0) {
        continue;
      }

      if (viewMode === "qr") {
        if (design.moduleStyle === "icons" && glyphScale < 1.45) {
          const r = Math.min(0.45, 0.34 * glyphScale) * scale;
          const cx = (x + 0.5) * scale;
          const cy = (y + 0.5) * scale;
          ctx.fillStyle = moduleFill;
          ctx.strokeStyle = moduleFill;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.lineCap = "round";
          ctx.lineWidth = r * 1.15;
          const isVisDark = (nx: number, ny: number) => {
            if (nx < 0 || ny < 0 || nx >= n || ny >= n) return false;
            if (isInsideFinder(nx, ny, n) || isInsideAlignment(nx, ny, aligns)) return false;
            const nIdx = ny * n + nx;
            return art.modules[nIdx] === 1 && !(omitMask[nIdx] === 1 && repair[nIdx] === 0);
          };
          if (isVisDark(x + 1, y)) {
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo((x + 1.5) * scale, cy);
            ctx.stroke();
          }
          if (isVisDark(x, y + 1)) {
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx, (y + 1.5) * scale);
            ctx.stroke();
          }
        } else {
          drawGlyphModule(ctx, x, y, scale, glyphScale, moduleFill, design.moduleStyle);
        }
      }
    }
  }

  // Draw art layers
  if (!result.isPlainFallback && artProg > 0.01) {
    const { doodleLayer, handLayer, charLayer } = renderArtLayers(
      n,
      art.version,
      scale,
      design,
      layout,
      charCanvas
    );

    ctx.save();
    if (viewMode === "sampling") {
      ctx.globalAlpha = 0.35;
    }
    if (artProg < 1) {
      ctx.beginPath();
      ctx.rect(0, 0, n * scale * artProg, n * scale);
      ctx.clip();
    }
    ctx.drawImage(doodleLayer, 0, 0);
    ctx.drawImage(handLayer, 0, 0);
    ctx.drawImage(charLayer, 0, 0);
    ctx.restore();
  }

  // Repair dots on top (only in QR view)
  if (viewMode === "qr" && modProg >= 0.85) {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const idx = y * n + x;
        if (repair[idx] === 0) continue;
        if (isInsideFinder(x, y, n) || isInsideAlignment(x, y, aligns)) continue;
        const isDark = art.modules[idx] === 1;
        ctx.fillStyle = isDark ? design.ink : design.paper;
        ctx.beginPath();
        ctx.arc(
          (x + 0.5) * scale,
          (y + 0.5) * scale,
          (isDark ? 0.32 : 0.35) * scale,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
  }

  // Sampling view dots
  if (viewMode === "sampling") {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const idx = y * n + x;
        const isDark = art.modules[idx] === 1;
        const cx = (x + 0.5) * scale;
        const cy = (y + 0.5) * scale;
        ctx.beginPath();
        ctx.arc(cx, cy, 0.22 * scale, 0, Math.PI * 2);
        if (isDark) {
          ctx.fillStyle = design.ink;
          ctx.fill();
        } else {
          ctx.fillStyle = design.paper;
          ctx.fill();
          ctx.strokeStyle = design.ink;
          ctx.lineWidth = Math.max(0.8, scale * 0.08);
          ctx.stroke();
        }
      }
    }
  }

  // Optional grid overlay
  if (gridProg > 0.01) {
    ctx.save();
    ctx.globalAlpha = 0.45 * gridProg;
    ctx.strokeStyle = "#6741d1";
    ctx.lineWidth = Math.max(0.7, scale * 0.05);
    for (let i = 0; i <= n; i++) {
      ctx.beginPath();
      ctx.moveTo(i * scale, 0);
      ctx.lineTo(i * scale, n * scale);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * scale);
      ctx.lineTo(n * scale, i * scale);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
  if (viewMode === "qr" && modProg > 0.85) {
    drawOuterFrameOnCtx(ctx, targetPx, design);
  }
}

/**
 * Full Art-QR pipeline:
 * 1. Generate QR matrix + block/codeword map via Rust WASM.
 * 2. Compute character, handwriting, and doodle layout.
 * 3. Detect conflicts against the QR matrix.
 * 4. Auto-tune repair margin & glyphScale until 6/6 scan checks pass.
 */
export async function buildArtQr(design: DesignState): Promise<ArtBuildResult> {
  const payload = design.text.trim() || "https://example.com/";
  await ensureFontsLoaded(design);

  let art: ArtQr;
  let isPlainFallback = false;
  let plainNotice: string | undefined;
  const usingOriginalGrid = Boolean(design.androidFix && design.originalGrid);

  const minVer = payload.length <= 16 ? 2 : 4;
  try {
    if (usingOriginalGrid && design.originalGrid) {
      art = await artQrFromMatrix(design.originalGrid.modules, design.originalGrid.size);
    } else {
      art = await generateArtQr(payload, minVer);
    }
  } catch {
    // Fallback to plain QR matrix for very long payloads (e.g. >86–200 byte strings)
    isPlainFallback = true;
    plainNotice =
      "Teks terlalu panjang untuk mode art — layer karakter/tulisan/doodle dinonaktifkan otomatis agar tetap terbaca.";
    const plain = await generateQrMatrix(payload, "M");
    art = {
      size: plain.size,
      version: Math.max(1, Math.round((plain.size - 17) / 4)),
      ec_level: plain.ec_level,
      mask: 0,
      modules: plain.modules,
      function_mask: plain.finder_mask,
      codeword_map: new Array(plain.size * plain.size).fill(-1),
      codeword_kind: [],
      codeword_block: [],
      block_budget: [],
    };
  }

  const charCanvas =
    !isPlainFallback && design.characterOn
      ? await loadCharacterCutout(design.characterId).catch(() => null)
      : null;

  const layout = computeLayout(art.size, art.version, design, isPlainFallback);

  let conflicts = new Uint8Array(art.size * art.size);
  let priority = new Uint8Array(art.size * art.size);
  let omitMask = new Uint8Array(art.size * art.size);

  if (!isPlainFallback) {
    const analysisScale = 8;
    const { doodleLayer, handLayer, charLayer } = renderArtLayers(
      art.size,
      art.version,
      analysisScale,
      design,
      layout,
      charCanvas
    );
    const analyzed = analyzeConflicts(
      art,
      design.paper,
      layout,
      doodleLayer,
      handLayer,
      charLayer,
      analysisScale
    );
    conflicts = analyzed.conflicts;
    priority = analyzed.priority;
    omitMask = analyzed.omitMask;
  }

  const tuneAttempts: { margin: number; glyphScale: number; keepOpenOmit: boolean }[] = [
    { margin: 2, glyphScale: 1.0, keepOpenOmit: true },
    { margin: 4, glyphScale: 1.0, keepOpenOmit: true },
    { margin: 6, glyphScale: 1.0, keepOpenOmit: true },
    { margin: 6, glyphScale: 1.3, keepOpenOmit: false },
    { margin: 6, glyphScale: 1.6, keepOpenOmit: false },
  ];

  const probeCanvas = document.createElement("canvas");
  let best: ArtBuildResult | null = null;

  for (const attempt of tuneAttempts) {
    const activeConflicts = attempt.keepOpenOmit
      ? conflicts
      : conflicts.map((c, idx) => (c === 1 && priority[idx] >= 2 ? 1 : 0));
    const activeOmit = attempt.keepOpenOmit
      ? omitMask
      : omitMask.map((o, idx) => (o === 1 && priority[idx] >= 2 ? 1 : 0));

    const repair = isPlainFallback
      ? new Uint8Array(art.size * art.size)
      : usingOriginalGrid && design.originalGrid
        ? await planRepairsForMatrix(
            design.originalGrid.modules,
            design.originalGrid.size,
            activeConflicts,
            priority,
            attempt.margin
          )
        : await planRepairs(payload, minVer, activeConflicts, priority, attempt.margin);

    const candidate: ArtBuildResult = {
      art,
      isPlainFallback,
      plainNotice,
      layout,
      conflicts: activeConflicts,
      priority,
      omitMask: activeOmit,
      repair,
      margin: attempt.margin,
      glyphScale: attempt.glyphScale,
      scan: { passedCount: 0, total: 6, allPassed: false, results: [] },
      charCanvas,
    };

    renderArtQrToCanvas(probeCanvas, candidate, design, 820, "qr");
    const scan = runScanChecks(probeCanvas, payload, {
      modules: art.modules,
      size: art.size,
      mustMatchMask: art.function_mask,
      repairMask: repair,
    });
    candidate.scan = scan;

    if (!best || scan.passedCount > best.scan.passedCount) {
      best = candidate;
    }
    if (scan.allPassed) {
      return candidate;
    }
  }

  return best!;
}

/**
 * Exports a crisp scalable SVG combining vector paper, finders, glyphs, repair
 * dots, and the composited art layer as an embedded PNG image.
 */
export function buildArtSvg(result: ArtBuildResult, design: DesignState): string {
  const { art, layout, repair, omitMask, glyphScale, charCanvas, isPlainFallback } = result;
  const n = art.size;
  const total = n + QUIET_MODULES * 2;
  const aligns = getAlignmentCenters(art.version);

  const finderSvg = (ox: number, oy: number) =>
    `<rect x="${ox}" y="${oy}" width="7" height="7" rx="1.55" fill="${design.ink}" />` +
    `<rect x="${ox + 1}" y="${oy + 1}" width="5" height="5" rx="1" fill="${design.paper}" />` +
    `<rect x="${ox + 2}" y="${oy + 2}" width="3" height="3" rx="0.72" fill="${design.ink}" />`;

  const alignSvg = (ax: number, ay: number) =>
    `<rect x="${ax - 2}" y="${ay - 2}" width="5" height="5" rx="0.95" fill="${design.ink}" />` +
    `<rect x="${ax - 1}" y="${ay - 1}" width="3" height="3" rx="0.55" fill="${design.paper}" />` +
    `<circle cx="${ax + 0.5}" cy="${ay + 0.5}" r="0.58" fill="${design.ink}" />`;

  let glyphs = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (isInsideFinder(x, y, n) || isInsideAlignment(x, y, aligns)) continue;
      const idx = y * n + x;
      if (art.modules[idx] !== 1) continue;
      if (omitMask[idx] === 1 && repair[idx] === 0) continue;
      const h = hashCoord(x, y);
      const cx = x + 0.5;
      const cy = y + 0.5;
      if (glyphScale >= 1.45) {
        const sz = Math.min(1.0, 0.62 * glyphScale);
        glyphs += `<rect x="${(cx - sz / 2).toFixed(3)}" y="${(cy - sz / 2).toFixed(3)}" width="${sz.toFixed(3)}" height="${sz.toFixed(3)}" rx="0.2" fill="${design.ink}" />`;
      } else if (h % 100 < 70) {
        const len = Math.min(0.95, 0.72 * glyphScale);
        const thick = Math.min(0.75, 0.36 * glyphScale);
        const deg = ((h >> 8) % 21) - 10 + (((h >> 16) & 1) ? 90 : 0);
        glyphs += `<line x1="${(-len / 2).toFixed(3)}" y1="0" x2="${(len / 2).toFixed(3)}" y2="0" stroke="${design.ink}" stroke-width="${thick.toFixed(3)}" stroke-linecap="round" transform="translate(${cx.toFixed(3)},${cy.toFixed(3)}) rotate(${deg})" />`;
      } else {
        const r = Math.min(0.46, 0.31 * glyphScale);
        glyphs += `<circle cx="${cx.toFixed(3)}" cy="${cy.toFixed(3)}" r="${r.toFixed(3)}" fill="${design.ink}" />`;
      }
    }
  }

  let artImgTag = "";
  if (!isPlainFallback) {
    const scale = 24;
    const { doodleLayer, handLayer, charLayer } = renderArtLayers(
      n,
      art.version,
      scale,
      design,
      layout,
      charCanvas
    );
    const merged = document.createElement("canvas");
    merged.width = doodleLayer.width;
    merged.height = doodleLayer.height;
    const mctx = merged.getContext("2d")!;
    mctx.drawImage(doodleLayer, 0, 0);
    mctx.drawImage(handLayer, 0, 0);
    mctx.drawImage(charLayer, 0, 0);
    artImgTag = `<image href="${merged.toDataURL("image/png")}" x="0" y="0" width="${n}" height="${n}" />`;
  }

  let repairs = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const idx = y * n + x;
      if (repair[idx] === 0) continue;
      if (isInsideFinder(x, y, n) || isInsideAlignment(x, y, aligns)) continue;
      const isDark = art.modules[idx] === 1;
      repairs += `<circle cx="${x + 0.5}" cy="${y + 0.5}" r="${isDark ? 0.32 : 0.35}" fill="${isDark ? design.ink : design.paper}" />`;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="1024" height="1024">
  <rect width="${total}" height="${total}" fill="${design.paper}" />
  <g transform="translate(${QUIET_MODULES}, ${QUIET_MODULES})">
    ${finderSvg(0, 0)}
    ${finderSvg(n - 7, 0)}
    ${finderSvg(0, n - 7)}
    ${aligns.map(([ax, ay]) => alignSvg(ax, ay)).join("")}
    ${glyphs}
    ${artImgTag}
    ${repairs}
  </g>
</svg>`;
}

export function exportArtPngBlob(
  result: ArtBuildResult,
  design: DesignState,
  px = 1600
): Promise<Blob> {
  const c = document.createElement("canvas");
  renderArtQrToCanvas(c, result, design, px, "qr");
  return new Promise((resolve, reject) => {
    c.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Gagal membuat PNG"));
    }, "image/png");
  });
}
