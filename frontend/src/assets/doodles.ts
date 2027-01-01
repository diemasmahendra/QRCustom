import type { CharacterTheme } from "./characters";

export interface DoodleDef {
  id: string;
  paths: { d: string; fill?: string; stroke?: boolean; strokeWidth?: number }[];
}

export const DOODLES: Record<string, DoodleDef> = {
  heart: {
    id: "heart",
    paths: [
      {
        d: "M12 20s-7.5-4.7-7.5-9.8A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.8C19.5 15.3 12 20 12 20z",
        fill: "#ff9eb5",
        stroke: true,
      },
    ],
  },
  star: {
    id: "star",
    paths: [
      {
        d: "M12 3.2l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.4l-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z",
        fill: "#ffda66",
        stroke: true,
      },
    ],
  },
  sparkle: {
    id: "sparkle",
    paths: [
      {
        d: "M12 2.5L14.2 9.8L21.5 12L14.2 14.2L12 21.5L9.8 14.2L2.5 12L9.8 9.8Z",
        fill: "#c7afff",
        stroke: true,
      },
    ],
  },
  smiley: {
    id: "smiley",
    paths: [
      { d: "M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17z", fill: "#ffda66", stroke: true },
      { d: "M9 10v.8M15 10v.8", stroke: true, strokeWidth: 2.3 },
      { d: "M8.8 14c1.2 1.8 5.2 1.8 6.4 0", stroke: true },
    ],
  },
  gift: {
    id: "gift",
    paths: [
      { d: "M4.5 9.5h15v10.5h-15z", fill: "#a5e3ff", stroke: true },
      { d: "M3.5 6.5h17v3.2h-17z", fill: "#c7afff", stroke: true },
      { d: "M12 6.5v13.5", stroke: true },
      { d: "M12 6.5c-2.5-3.5-5-1.5-4.5 0M12 6.5c2.5-3.5 5-1.5 4.5 0", stroke: true },
    ],
  },
  boba: {
    id: "boba",
    paths: [
      { d: "M7 8h10l-1.3 12.2H8.3z", fill: "#e6d2ff", stroke: true },
      { d: "M6 8h12", stroke: true, strokeWidth: 2.2 },
      { d: "M12 8l2-5", stroke: true, strokeWidth: 2 },
      { d: "M10 17.5h.1M12.5 18h.1M14.2 16.5h.1M10.5 15h.1", stroke: true, strokeWidth: 2.4 },
    ],
  },
  flower: {
    id: "flower",
    paths: [
      { d: "M12 4.5a3 3 0 0 1 3 3 3 3 0 0 1 3 3 3 3 0 0 1-3 3 3 3 0 0 1-3 3 3 3 0 0 1-3-3 3 3 0 0 1-3-3 3 3 0 0 1 3-3 3 3 0 0 1 3-3z", fill: "#ffc2d4", stroke: true },
      { d: "M12 8.5a2 2 0 1 0 0 4a2 2 0 1 0 0-4z", fill: "#ffda66", stroke: true },
    ],
  },
  music: {
    id: "music",
    paths: [
      { d: "M9 17.5V6.5l10-2v11", stroke: true },
      { d: "M6.5 19a2.5 2.5 0 1 0 2.5-2.5A2.5 2.5 0 0 0 6.5 19z", fill: "#c7afff", stroke: true },
      { d: "M16.5 17a2.5 2.5 0 1 0 2.5-2.5A2.5 2.5 0 0 0 16.5 17z", fill: "#c7afff", stroke: true },
    ],
  },
  cloud: {
    id: "cloud",
    paths: [
      {
        d: "M6.5 17.5h11a3.5 3.5 0 0 0 .5-6.9A4.8 4.8 0 0 0 9 8.8 3.6 3.6 0 0 0 6.5 17.5z",
        fill: "#d7f0ff",
        stroke: true,
      },
    ],
  },
  arrow: {
    id: "arrow",
    paths: [
      { d: "M4 17c4-7 10-8 16-6", stroke: true },
      { d: "M16 7.5l4.2 3.5-4.8 2.2", stroke: true },
    ],
  },
  lightning: {
    id: "lightning",
    paths: [
      { d: "M13.5 3L5.5 13h5.5l-1 8 8-10h-5.5z", fill: "#ffda66", stroke: true },
    ],
  },
  lollipop: {
    id: "lollipop",
    paths: [
      { d: "M12 13v8", stroke: true },
      { d: "M12 4.5a5 5 0 1 0 0 10a5 5 0 1 0 0-10z", fill: "#ffb3d9", stroke: true },
      { d: "M10.5 9.5a2 2 0 1 1 3 0", stroke: true },
    ],
  },
  hi: {
    id: "hi",
    paths: [
      { d: "M4 6v11M10 6v11M4 11.5h6", stroke: true, strokeWidth: 2.2 },
      { d: "M14.5 9.5v7.5M14.5 6.2v.4", stroke: true, strokeWidth: 2.2 },
      { d: "M19 6v7.5M19 16.6v.4", stroke: true, strokeWidth: 2.2 },
    ],
  },
  moon: {
    id: "moon",
    paths: [
      { d: "M16.5 15.5A6.5 6.5 0 1 1 10.5 4.2a5 5 0 0 0 6 11.3z", fill: "#ffe484", stroke: true },
    ],
  },
  sun: {
    id: "sun",
    paths: [
      { d: "M12 7.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9z", fill: "#ffda66", stroke: true },
      { d: "M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4", stroke: true },
    ],
  },
  paw: {
    id: "paw",
    paths: [
      { d: "M12 12.2c-2.6 0-4.8 2.2-4.8 4.4 0 1.8 1.7 2.8 4.8 2.8s4.8-1 4.8-2.8c0-2.2-2.2-4.4-4.8-4.4z", fill: "#f7bfd8", stroke: true },
      { d: "M7.5 10.5a1.5 1.5 0 1 0 0-3a1.5 1.5 0 1 0 0 3zM12 8.2a1.5 1.5 0 1 0 0-3a1.5 1.5 0 1 0 0 3zM16.5 10.5a1.5 1.5 0 1 0 0-3a1.5 1.5 0 1 0 0 3z", fill: "#f7bfd8", stroke: true },
    ],
  },
  fish: {
    id: "fish",
    paths: [
      { d: "M4 12c2.5-4.5 9-5 13 0-4 5-10.5 4.5-13 0z", fill: "#a6e7ff", stroke: true },
      { d: "M17 12l3.8-3.2v6.4z", fill: "#a6e7ff", stroke: true },
      { d: "M8.5 11.2v.4", stroke: true, strokeWidth: 2.3 },
    ],
  },
  donut: {
    id: "donut",
    paths: [
      { d: "M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16z", fill: "#ffb7d5", stroke: true },
      { d: "M12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5z", fill: "#ffffff", stroke: true },
    ],
  },
  catface: {
    id: "catface",
    paths: [
      { d: "M5 10.5L6.5 4.5l4.2 3h2.6l4.2-3 1.5 6a7.2 7.2 0 1 1-14 0z", fill: "#ffe7d6", stroke: true },
      { d: "M9.5 12v.5M14.5 12v.5", stroke: true, strokeWidth: 2.2 },
      { d: "M11 14.5c.7.6 1.3.6 2 0", stroke: true },
    ],
  },
  dress: {
    id: "dress",
    paths: [
      { d: "M9.5 4.5h5L13.5 9l4 10.5h-11L10.5 9z", fill: "#9bd6ff", stroke: true },
      { d: "M9.5 9h5", stroke: true },
    ],
  },
  heartEyes: {
    id: "heartEyes",
    paths: [
      { d: "M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17z", fill: "#ffda66", stroke: true },
      { d: "M8.8 11c-1.4-1.1-2-.2-1.2.8.6.7 1.2 1 1.2 1s.6-.3 1.2-1c.8-1 .2-1.9-1.2-.8z", fill: "#ff4d79", stroke: true, strokeWidth: 1.3 },
      { d: "M15.2 11c-1.4-1.1-2-.2-1.2.8.6.7 1.2 1 1.2 1s.6-.3 1.2-1c.8-1 .2-1.9-1.2-.8z", fill: "#ff4d79", stroke: true, strokeWidth: 1.3 },
      { d: "M8.8 14.8c1.5 2 4.9 2 6.4 0", stroke: true },
    ],
  },
  fire: {
    id: "fire",
    paths: [
      { d: "M12.5 3c1.5 3.5-1 5.2 1.2 7.5 1-1.2 1.8-2.4 1.8-3.5 2.4 2 3.5 4.8 3.5 7.2a7 7 0 1 1-14 0c0-3.2 2.2-6 5-8.2-.2 1.6.5 2.5 1.5 3-1-2.2-.2-4.4 1-6z", fill: "#ff924c", stroke: true },
      { d: "M12 13.5c1.6 1.5 2.2 3 1.5 4.3a2.2 2.2 0 0 1-3.4.2c-.8-1.1-.4-2.8 1.9-4.5z", fill: "#ffda66", stroke: false },
    ],
  },
  crown: {
    id: "crown",
    paths: [
      { d: "M4 17.5L3 8l5 4 4-6 4 6 5-4-1 9.5z", fill: "#ffda66", stroke: true },
      { d: "M4 17.5h16", stroke: true, strokeWidth: 2.2 },
    ],
  },
  coffee: {
    id: "coffee",
    paths: [
      { d: "M5.5 10h10.5v6.5a4 4 0 0 1-4 4H9.5a4 4 0 0 1-4-4z", fill: "#ffe4b5", stroke: true },
      { d: "M16 11h2a2 2 0 0 1 0 4h-2", stroke: true },
      { d: "M9 6.5c-.6-1 .6-1.8 0-2.8M12.5 6.5c-.6-1 .6-1.8 0-2.8", stroke: true, strokeWidth: 1.6 },
    ],
  },
  ribbon: {
    id: "ribbon",
    paths: [
      { d: "M10.5 11.5C7 8.5 4 9.5 4.5 12.5s4 3 6 .5M13.5 11.5c3.5-3 6.5-2 6 1s-4 3-6 .5", fill: "#ffb3d9", stroke: true },
      { d: "M12 10.5a1.8 1.8 0 1 0 0 3.6a1.8 1.8 0 1 0 0-3.6z", fill: "#ff7eb9", stroke: true },
      { d: "M11 14l-2.2 5M13 14l2.2 5", stroke: true },
    ],
  },
  bubbleLove: {
    id: "bubbleLove",
    paths: [
      { d: "M4.5 6.5h15a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H10l-4 3v-3H4.5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z", fill: "#ffffff", stroke: true },
      { d: "M12 14.8s-3.2-2-3.2-4.1a1.8 1.8 0 0 1 3.2-1.1 1.8 1.8 0 0 1 3.2 1.1c0 2.1-3.2 4.1-3.2 4.1z", fill: "#ff7eb9", stroke: true, strokeWidth: 1.4 },
    ],
  },
};

export const THEME_DOODLES: Record<CharacterTheme | "Romantic", string[]> = {
  Chibi: ["hi", "heartEyes", "boba", "smiley", "ribbon", "bubbleLove", "sparkle", "heart", "crown", "flower"],
  Hewan: ["paw", "heart", "heartEyes", "fish", "catface", "bubbleLove", "sparkle", "star", "smiley", "hi"],
  Jajanan: ["donut", "coffee", "boba", "fire", "heartEyes", "heart", "sparkle", "smiley", "lollipop", "hi"],
  Langit: ["moon", "sun", "star", "cloud", "sparkle", "fire", "crown", "heart", "music", "hi"],
  Hutan: ["flower", "paw", "heart", "star", "cloud", "sun", "sparkle", "smiley", "hi"],
  Laut: ["fish", "cloud", "sparkle", "star", "heart", "bubbleLove", "smiley", "hi"],
  Buah: ["flower", "heart", "heartEyes", "sparkle", "sun", "lollipop", "smiley", "hi"],
  Seram: ["moon", "star", "sparkle", "fire", "catface", "crown", "heart", "lightning", "hi"],
  Musik: ["music", "star", "sparkle", "heart", "heartEyes", "fire", "smiley", "hi"],
  Olahraga: ["star", "fire", "lightning", "crown", "smiley", "sparkle", "heart", "hi"],
  Profesi: ["sparkle", "star", "crown", "heart", "coffee", "flower", "smiley", "hi"],
  Gadget: ["lightning", "star", "sparkle", "moon", "cloud", "fire", "smiley", "hi"],
  Kafe: ["coffee", "donut", "boba", "heart", "heartEyes", "sparkle", "smiley", "hi"],
  Nusantara: ["sun", "flower", "star", "crown", "heart", "sparkle", "fire", "hi"],
  Romantic: ["heart", "heartEyes", "bubbleLove", "ribbon", "flower", "sparkle", "music", "gift", "star"],
};
