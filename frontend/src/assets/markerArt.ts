export interface SketchDef {
  id: string;
  /** Pure ink stroke paths in 24x24 viewBox */
  strokes: { d: string; width?: number }[];
  /** Solid ink dot accents (eyes, seeds, etc.) */
  dots?: { x: number; y: number; r: number }[];
}

export const DOODLE_SKETCHES: SketchDef[] = [
  {
    id: "watermelon",
    strokes: [
      { d: "M3 8.5c4.5 9 13.5 9 18 0c-6 1.2-12 1.2-18 0z", width: 2.1 },
      { d: "M5 10.5c3.8 5.2 10.2 5.2 14 0", width: 1.6 },
    ],
    dots: [
      { x: 9.5, y: 11.2, r: 0.9 },
      { x: 12, y: 12.2, r: 0.9 },
      { x: 14.5, y: 11.2, r: 0.9 },
    ],
  },
  {
    id: "puppy",
    strokes: [
      { d: "M6.5 9.5c0-3.2 2.5-5.5 5.5-5.5s5.5 2.3 5.5 5.5c0 4-2.2 6.8-5.5 6.8s-5.5-2.8-5.5-6.8z", width: 2.0 },
      { d: "M6.5 8c-2.5 1-3.2 4.5-2 6.5c1.2.4 2-.5 2-2", width: 1.9 },
      { d: "M17.5 8c2.5 1 3.2 4.5 2 6.5c-1.2.4-2-.5-2-2", width: 1.9 },
      { d: "M10.2 13.2c1.2 1 2.4 1 3.6 0", width: 1.8 },
    ],
    dots: [
      { x: 9.8, y: 9.2, r: 1.0 },
      { x: 14.2, y: 9.2, r: 1.0 },
      { x: 12, y: 11.4, r: 1.3 },
    ],
  },
  {
    id: "ladybug",
    strokes: [
      { d: "M12 6.5a6.2 6.2 0 1 0 0 12.4a6.2 6.2 0 1 0 0-12.4z", width: 2.1 },
      { d: "M7.5 9.5h9M12 9.5v9.4", width: 1.8 },
      { d: "M9.5 6.5l-1.5-2.5M14.5 6.5l1.5-2.5", width: 1.8 },
    ],
    dots: [
      { x: 9.5, y: 13, r: 1.0 },
      { x: 14.5, y: 13, r: 1.0 },
      { x: 10, y: 16, r: 0.9 },
      { x: 14, y: 16, r: 0.9 },
    ],
  },
  {
    id: "house",
    strokes: [
      { d: "M3.5 11.5L12 4.2l8.5 7.3", width: 2.2 },
      { d: "M6 10.5v9h12v-9", width: 2.0 },
      { d: "M10 19.5v-5h4v5", width: 1.8 },
    ],
  },
  {
    id: "cloud",
    strokes: [
      { d: "M6.5 17.5h11a3.6 3.6 0 0 0 .5-7.1a4.8 4.8 0 0 0-9-1.7a3.6 3.6 0 0 0-2.5 8.8z", width: 2.1 },
    ],
  },
  {
    id: "balloon",
    strokes: [
      { d: "M12 3.5c-4 0-6.5 3-6.5 6.8c0 3.2 2.4 5.8 4 7.2h5c1.6-1.4 4-4 4-7.2c0-3.8-2.5-6.8-6.5-6.8z", width: 2.0 },
      { d: "M12 3.5c-1.8 3-1.8 10 0 14M12 3.5c1.8 3 1.8 10 0 14", width: 1.4 },
      { d: "M10 19.5h4v2h-4z", width: 1.7 },
    ],
  },
  {
    id: "envelope",
    strokes: [
      { d: "M3.5 6.5h17v11h-17z", width: 2.0 },
      { d: "M3.5 6.5L12 13l8.5-6.5", width: 1.9 },
    ],
  },
  {
    id: "fish",
    strokes: [
      { d: "M3.5 12c3-4.8 9.2-5.2 13.5 0c-4.3 5.2-10.5 4.8-13.5 0z", width: 2.0 },
      { d: "M17 12l4-3.5v7z", width: 1.9 },
    ],
    dots: [{ x: 8, y: 11.2, r: 1.0 }],
  },
  {
    id: "smiley",
    strokes: [
      { d: "M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17z", width: 2.1 },
      { d: "M8.5 14c1.5 2 5.5 2 7 0", width: 1.9 },
    ],
    dots: [
      { x: 9.2, y: 10, r: 1.1 },
      { x: 14.8, y: 10, r: 1.1 },
    ],
  },
  {
    id: "sparkles",
    strokes: [
      { d: "M10 3l1.6 4.8L16.4 9.4l-4.8 1.6L10 15.8L8.4 11L3.6 9.4l4.8-1.6z", width: 1.9 },
      { d: "M18.5 14l.9 2.6l2.6.9l-2.6.9l-.9 2.6l-.9-2.6l-2.6-.9l2.6-.9z", width: 1.6 },
    ],
  },
];

export interface MarkerIconDef {
  id: string;
  /** Pastel tint fill paths (drawn slightly offset in icons mode) */
  tints: string[];
  /** Bold marker ink strokes */
  strokes: { d: string; width?: number }[];
  dots?: { x: number; y: number; r: number }[];
}

export const MARKER_ICONS: MarkerIconDef[] = [
  {
    id: "lock",
    tints: ["M5 10.5h14v10H5z"],
    strokes: [
      { d: "M5 10.5h14v10H5z", width: 2.4 },
      { d: "M8 10.5V7.5a4 4 0 0 1 8 0v3", width: 2.3 },
      { d: "M12 14.5v2.5", width: 2.3 },
    ],
  },
  {
    id: "flask",
    tints: ["M7 14h10l2.2 5.5H4.8z"],
    strokes: [
      { d: "M9.5 4.5h5M10 4.5v5.2L5 19.5h14l-5-9.8V4.5", width: 2.3 },
      { d: "M7.2 14.5h9.6", width: 1.9 },
    ],
  },
  {
    id: "rocket",
    tints: ["M12 3.5c3.2 2.4 4.5 6.8 3.6 11.2H8.4C7.5 10.3 8.8 5.9 12 3.5z"],
    strokes: [
      { d: "M12 3.5c3.2 2.4 4.5 6.8 3.6 11.2H8.4C7.5 10.3 8.8 5.9 12 3.5z", width: 2.3 },
      { d: "M8.4 13l-2.8 2.6v2.2l3.4-1.2M15.6 13l2.8 2.6v2.2l-3.4-1.2", width: 2.1 },
      { d: "M12 8.5a1.6 1.6 0 1 0 0 3.2a1.6 1.6 0 1 0 0-3.2z", width: 2.0 },
    ],
  },
  {
    id: "balloon-icon",
    tints: ["M12 3.5a6.2 6.8 0 1 0 0 13.6a6.2 6.8 0 1 0 0-13.6z"],
    strokes: [
      { d: "M12 3.5a6.2 6.8 0 1 0 0 13.6a6.2 6.8 0 1 0 0-13.6z", width: 2.3 },
      { d: "M12 17.2c-1 1.8 1.2 2.6 0 4.3", width: 2.0 },
    ],
  },
  {
    id: "bus",
    tints: ["M4 7.5h16v9.5H4z"],
    strokes: [
      { d: "M4 7.5h16v9.5H4z", width: 2.3 },
      { d: "M6.5 10h3.5v3H6.5zM11.5 10h3.5v3h-3.5zM16.5 10h2v3h-2z", width: 1.8 },
    ],
    dots: [
      { x: 7.5, y: 18.2, r: 1.6 },
      { x: 16.5, y: 18.2, r: 1.6 },
    ],
  },
  {
    id: "bolt",
    tints: ["M13.5 2.5L5.5 13h5.5l-1 8.5 8.5-10.5H13z"],
    strokes: [
      { d: "M13.5 2.5L5.5 13h5.5l-1 8.5 8.5-10.5H13z", width: 2.3 },
    ],
  },
  {
    id: "owl",
    tints: ["M6.5 6.5h11v12h-11z"],
    strokes: [
      { d: "M6.5 6.5c0-1.5 2-2 3.5-.8h4c1.5-1.2 3.5-.7 3.5.8v7.5c0 3.2-2.4 5.5-5.5 5.5s-5.5-2.3-5.5-5.5z", width: 2.3 },
      { d: "M9.5 10a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3zM14.5 10a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3z", width: 2.0 },
      { d: "M11.2 13.5l.8 1.2.8-1.2", width: 2.0 },
    ],
  },
];
