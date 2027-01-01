export type HandFontId = "Marker" | "Loop" | "Round" | "Tall" | "Pop" | "Slab";
export type DoodleDensity = "few" | "some" | "lots";
export type ModuleStyle = "sketch" | "marker" | "icons" | "emote" | "dots";
export type FrameStyle = "none" | "bottom" | "top" | "balloon" | "ribbon" | "phone";
export type EyeOuterStyle = "rounded" | "square" | "circle" | "leaf" | "drop" | "flower";
export type EyeInnerStyle = "rounded" | "square" | "circle" | "diamond" | "star" | "heart";

export const HAND_EMOJI_CHIPS = [
  "✨",
  "❤️",
  "🔥",
  "☕",
  "🥳",
  "💸",
  "🌸",
  "🐾",
  "(◕‿◕)",
  "★",
];

export interface DesignState {
  text: string;
  characterOn: boolean;
  characterId: string;
  charSize: number; // 60..140
  charX: number; // -50..50
  charY: number; // -50..50
  handOn: boolean;
  handText: string;
  handFont: HandFontId;
  handAuto: boolean;
  doodlesOn: boolean;
  doodleDensity: DoodleDensity;
  doodleSeed: number;
  doodleThemeOverride?: "Romantic" | null;
  moduleStyle: ModuleStyle;
  ink: string;
  ink2?: string | null;
  paper: string;
  frameStyle?: FrameStyle;
  frameText?: string;
  eyeOuter?: EyeOuterStyle;
  eyeInner?: EyeInnerStyle;
  eyeColor?: string | null;
  originalGrid?: { modules: number[]; size: number } | null;
  androidFix?: boolean;
  qrisReadOnly?: boolean;
}

export const HAND_FONTS: { id: HandFontId; family: string; weight: number }[] = [
  { id: "Marker", family: '"Permanent Marker", cursive', weight: 400 },
  { id: "Loop", family: '"Dancing Script", cursive', weight: 700 },
  { id: "Round", family: '"Patrick Hand", cursive', weight: 400 },
  { id: "Tall", family: '"Amatic SC", cursive', weight: 700 },
  { id: "Pop", family: '"Chewy", cursive', weight: 400 },
  { id: "Slab", family: '"Kalam", cursive', weight: 700 },
];

export const INK_SWATCHES = ["#211933", "#2141b8", "#b42323", "#0f6b45", "#5a2391"];
export const PAPER_SWATCHES = ["#ffffff", "#fff4d6", "#ffe4ec", "#dff7ec"];

export const DEFAULT_DESIGN: DesignState = {
  text: "https://example.com/",
  characterOn: true,
  characterId: "hana",
  charSize: 100,
  charX: 0,
  charY: 0,
  handOn: true,
  handText: "scan me!",
  handFont: "Marker",
  handAuto: true,
  doodlesOn: true,
  doodleDensity: "some",
  doodleSeed: 42,
  doodleThemeOverride: null,
  moduleStyle: "sketch",
  ink: "#211933",
  ink2: null,
  paper: "#ffffff",
  frameStyle: "none",
  frameText: "SCAN ME",
  eyeOuter: "rounded",
  eyeInner: "rounded",
  eyeColor: null,
  originalGrid: null,
  androidFix: true,
  qrisReadOnly: false,
};

export function autoHandText(payload: string): string {
  const s = payload.trim();
  if (s.startsWith("000201")) return "bayar di sini!";
  if (/wa\.me|whatsapp\.com/i.test(s)) return "chat aku!";
  if (s.toUpperCase().startsWith("WIFI:")) return "wifi gratis!";
  return "scan me!";
}

export function isQrisPayload(payload: string): boolean {
  const s = payload.trim();
  return s.startsWith("000201") && s.includes("5802ID");
}

export interface StylePreset {
  id: string;
  name: string;
  bg: string;
  accent: string;
  charId?: string;
  heartBadge?: boolean;
  apply: Partial<DesignState>;
}

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: "kawaii",
    name: "Kawaii",
    bg: "#ffe4ec",
    accent: "#b82d6a",
    charId: "momo",
    apply: {
      characterOn: true,
      characterId: "momo",
      handOn: true,
      handFont: "Pop",
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      ink: "#3b1f47",
      paper: "#ffe4ec",
    },
  },
  {
    id: "minimal",
    name: "Minimal",
    bg: "#ffffff",
    accent: "#1b1920",
    apply: {
      characterOn: false,
      handOn: true,
      handFont: "Marker",
      doodlesOn: false,
      doodleThemeOverride: null,
      ink: "#211933",
      paper: "#ffffff",
    },
  },
  {
    id: "pastel",
    name: "Pastel",
    bg: "#dff7ec",
    accent: "#0f6b45",
    charId: "kelinci",
    apply: {
      characterOn: true,
      characterId: "kelinci",
      handOn: true,
      handFont: "Round",
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      ink: "#1c3f35",
      paper: "#dff7ec",
    },
  },
  {
    id: "sketchbook",
    name: "Sketchbook",
    bg: "#fff4d6",
    accent: "#1b1920",
    apply: {
      characterOn: true,
      characterId: "hana",
      handOn: true,
      handFont: "Loop",
      doodlesOn: true,
      doodleDensity: "lots",
      doodleThemeOverride: null,
      ink: "#211933",
      paper: "#fff4d6",
    },
  },
  {
    id: "romantic",
    name: "Romantic",
    bg: "#ffe4ec",
    accent: "#9f1239",
    charId: "hana",
    heartBadge: true,
    apply: {
      characterOn: true,
      characterId: "hana",
      handOn: true,
      handFont: "Loop",
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: "Romantic",
      ink: "#7a1d3a",
      paper: "#ffe4ec",
    },
  },
  {
    id: "midnight",
    name: "Midnight",
    bg: "#e8edff",
    accent: "#1b2559",
    charId: "bulan",
    apply: {
      characterOn: true,
      characterId: "bulan",
      handOn: true,
      handFont: "Slab",
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      ink: "#1b2559",
      paper: "#e8edff",
    },
  },
  {
    id: "emoji-party",
    name: "Emoji Party",
    bg: "#fff1c9",
    accent: "#b45309",
    charId: "sora",
    apply: {
      characterOn: true,
      characterId: "sora",
      handOn: true,
      handFont: "Pop",
      handText: "scan me! 🥳✨",
      handAuto: false,
      doodlesOn: true,
      doodleDensity: "lots",
      doodleThemeOverride: null,
      moduleStyle: "emote",
      ink: "#3a2a14",
      paper: "#fff7dc",
    },
  },
  {
    id: "kafe",
    name: "Kafe",
    bg: "#f3e6d6",
    accent: "#6b4226",
    charId: "eskopi",
    apply: {
      characterOn: true,
      characterId: "eskopi",
      handOn: true,
      handFont: "Loop",
      handText: "ngopi dulu ☕",
      handAuto: false,
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      moduleStyle: "dots",
      ink: "#4a2c17",
      paper: "#fbf3e8",
    },
  },
  {
    id: "nusantara",
    name: "Nusantara",
    bg: "#fde8d8",
    accent: "#9a3412",
    charId: "komodo",
    apply: {
      characterOn: true,
      characterId: "komodo",
      handOn: true,
      handFont: "Slab",
      handText: "halo Indonesia!",
      handAuto: false,
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      moduleStyle: "sketch",
      ink: "#7c2d12",
      paper: "#fff4ec",
    },
  },
  {
    id: "ocean",
    name: "Ocean",
    bg: "#d9f1ff",
    accent: "#075985",
    charId: "paus",
    apply: {
      characterOn: true,
      characterId: "paus",
      handOn: true,
      handFont: "Round",
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      moduleStyle: "dots",
      ink: "#0c3c5e",
      paper: "#eef9ff",
    },
  },
  {
    id: "forest",
    name: "Forest",
    bg: "#e2f3dc",
    accent: "#166534",
    charId: "rubah",
    apply: {
      characterOn: true,
      characterId: "rubah",
      handOn: true,
      handFont: "Marker",
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      moduleStyle: "sketch",
      ink: "#14412a",
      paper: "#f3faef",
    },
  },
  {
    id: "spooky",
    name: "Spooky",
    bg: "#ece4ff",
    accent: "#5b21b6",
    charId: "hantu",
    apply: {
      characterOn: true,
      characterId: "hantu",
      handOn: true,
      handFont: "Tall",
      handText: "boo! scan me",
      handAuto: false,
      doodlesOn: true,
      doodleDensity: "lots",
      doodleThemeOverride: null,
      moduleStyle: "sketch",
      ink: "#2e1065",
      paper: "#f5f0ff",
    },
  },
  {
    id: "fruity",
    name: "Fruity",
    bg: "#ffe3e3",
    accent: "#be123c",
    charId: "stroberi",
    apply: {
      characterOn: true,
      characterId: "stroberi",
      handOn: true,
      handFont: "Pop",
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      moduleStyle: "emote",
      ink: "#5f1020",
      paper: "#fff5f5",
    },
  },
  {
    id: "gamer",
    name: "Gamer",
    bg: "#e0f7ef",
    accent: "#047857",
    charId: "gamepad",
    apply: {
      characterOn: true,
      characterId: "gamepad",
      handOn: true,
      handFont: "Slab",
      handText: "press start",
      handAuto: false,
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      moduleStyle: "dots",
      ink: "#064e3b",
      paper: "#f0fdf8",
    },
  },
  {
    id: "musik",
    name: "Musik",
    bg: "#f4e8ff",
    accent: "#7e22ce",
    charId: "gitar",
    apply: {
      characterOn: true,
      characterId: "gitar",
      handOn: true,
      handFont: "Loop",
      handText: "play me ♪",
      handAuto: false,
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      moduleStyle: "sketch",
      ink: "#3b0764",
      paper: "#faf5ff",
    },
  },
  {
    id: "sakura",
    name: "Sakura",
    bg: "#ffe4ef",
    accent: "#9d174d",
    charId: "momo",
    heartBadge: true,
    apply: {
      characterOn: true,
      characterId: "momo",
      handOn: true,
      handFont: "Loop",
      handText: "sakura 🌸",
      handAuto: false,
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: "Romantic",
      moduleStyle: "sketch",
      ink: "#831843",
      paper: "#fff0f6",
    },
  },
  {
    id: "boba-time",
    name: "Boba Time",
    bg: "#ede9fe",
    accent: "#5b21b6",
    charId: "esteh",
    apply: {
      characterOn: true,
      characterId: "esteh",
      handOn: true,
      handFont: "Pop",
      handText: "boba time! ✨",
      handAuto: false,
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      moduleStyle: "emote",
      ink: "#4c1d95",
      paper: "#f5f3ff",
    },
  },
  {
    id: "astro",
    name: "Astro",
    bg: "#e0e7ff",
    accent: "#312e81",
    charId: "astronot",
    apply: {
      characterOn: true,
      characterId: "astronot",
      handOn: true,
      handFont: "Slab",
      handText: "to the moon!",
      handAuto: false,
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      moduleStyle: "dots",
      ink: "#1e1b4b",
      paper: "#eef2ff",
    },
  },
  {
    id: "matcha",
    name: "Matcha",
    bg: "#dcfce7",
    accent: "#166534",
    charId: "matcha",
    apply: {
      characterOn: true,
      characterId: "matcha",
      handOn: true,
      handFont: "Round",
      handText: "matcha day 🌿",
      handAuto: false,
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      moduleStyle: "sketch",
      ink: "#14532d",
      paper: "#f0fdf4",
    },
  },
  {
    id: "sunset",
    name: "Sunset",
    bg: "#ffedd5",
    accent: "#c2410c",
    charId: "matahari",
    apply: {
      characterOn: true,
      characterId: "matahari",
      handOn: true,
      handFont: "Marker",
      handText: "good vibes ☀️",
      handAuto: false,
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      moduleStyle: "sketch",
      ink: "#9a3412",
      paper: "#fff7ed",
    },
  },
  {
    id: "bakery",
    name: "Bakery",
    bg: "#fef9c3",
    accent: "#854d0e",
    charId: "croissant",
    apply: {
      characterOn: true,
      characterId: "croissant",
      handOn: true,
      handFont: "Loop",
      handText: "fresh baked!",
      handAuto: false,
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      moduleStyle: "dots",
      ink: "#78350f",
      paper: "#fefce8",
    },
  },
  {
    id: "cyber",
    name: "Cyber",
    bg: "#cffafe",
    accent: "#0e7490",
    charId: "robot",
    apply: {
      characterOn: true,
      characterId: "robot",
      handOn: true,
      handFont: "Slab",
      handText: "beep boop ⚡",
      handAuto: false,
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      moduleStyle: "dots",
      ink: "#0f172a",
      paper: "#ecfeff",
    },
  },
  {
    id: "chibi-ayu",
    name: "Ayu Pastel",
    bg: "#f3e8ff",
    accent: "#6b21a8",
    charId: "ayu",
    apply: {
      characterOn: true,
      characterId: "ayu",
      handOn: true,
      handFont: "Round",
      handText: "yuk scan! ✨",
      handAuto: false,
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      moduleStyle: "sketch",
      ink: "#581c87",
      paper: "#faf5ff",
    },
  },
  {
    id: "clean-qris",
    name: "Clean QRIS",
    bg: "#d1fae5",
    accent: "#065f46",
    apply: {
      characterOn: false,
      handOn: true,
      handFont: "Marker",
      handText: "bayar di sini!",
      handAuto: false,
      doodlesOn: false,
      doodleThemeOverride: null,
      moduleStyle: "dots",
      ink: "#064e3b",
      paper: "#ffffff",
    },
  },
  {
    id: "marker-doodle",
    name: "Marker Doodle",
    bg: "#ffd22e",
    accent: "#1b1920",
    apply: {
      characterOn: false,
      handOn: true,
      handFont: "Round",
      handText: "hi! scan me",
      handAuto: false,
      doodlesOn: true,
      doodleDensity: "lots",
      doodleThemeOverride: null,
      moduleStyle: "marker",
      ink: "#1b1920",
      paper: "#ffffff",
    },
  },
  {
    id: "marker-ikon",
    name: "Marker Ikon",
    bg: "#a9d3ff",
    accent: "#1c3aa9",
    apply: {
      characterOn: false,
      handOn: true,
      handFont: "Round",
      handText: "scan me!",
      handAuto: false,
      doodlesOn: true,
      doodleDensity: "some",
      doodleThemeOverride: null,
      moduleStyle: "icons",
      ink: "#1c3aa9",
      paper: "#ffffff",
    },
  },
];

const DRAFT_KEY = "qrdoodle_id_draft_v1";
const FAV_KEY = "qrdoodle_id_favorites_v1";

export interface SavedDesign {
  id: string;
  name: string;
  thumbnail: string;
  createdAt: number;
  state: DesignState;
}

export function loadDraft(): DesignState {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return DEFAULT_DESIGN;
    const parsed = JSON.parse(raw) as Partial<DesignState>;
    if (parsed.text === "https://qrdoodle.id/" || parsed.text === "https://qrmaker.app/") {
      parsed.text = "https://example.com/";
    }
    return { ...DEFAULT_DESIGN, ...parsed };
  } catch {
    return DEFAULT_DESIGN;
  }
}

export function saveDraft(state: DesignState): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function loadFavorites(): SavedDesign[] {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SavedDesign[];
  } catch {
    return [];
  }
}

export function saveFavorites(items: SavedDesign[]): void {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}
