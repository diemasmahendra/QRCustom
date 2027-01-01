export type CharacterTheme =
  | "Chibi"
  | "Hewan"
  | "Jajanan"
  | "Langit"
  | "Hutan"
  | "Laut"
  | "Buah"
  | "Seram"
  | "Musik"
  | "Olahraga"
  | "Profesi"
  | "Gadget"
  | "Kafe"
  | "Nusantara";

export interface CharacterDef {
  id: string;
  name: string;
  theme: CharacterTheme;
  src: string;
}

export const CHARACTER_THEMES: CharacterTheme[] = [
  "Chibi",
  "Hewan",
  "Jajanan",
  "Langit",
  "Hutan",
  "Laut",
  "Buah",
  "Seram",
  "Musik",
  "Olahraga",
  "Profesi",
  "Gadget",
  "Kafe",
  "Nusantara",
];

export const CHARACTERS: CharacterDef[] = [
  // Chibi
  { id: "hana", name: "Hana", theme: "Chibi", src: "/characters/hana.png" },
  { id: "nori", name: "Nori", theme: "Chibi", src: "/characters/nori.png" },
  { id: "momo", name: "Momo", theme: "Chibi", src: "/characters/momo.png" },
  { id: "kopi", name: "Kopi", theme: "Chibi", src: "/characters/kopi.svg" },
  { id: "sora", name: "Sora", theme: "Chibi", src: "/characters/sora.svg" },
  { id: "ren", name: "Ren", theme: "Chibi", src: "/characters/ren.svg" },
  { id: "yuna", name: "Yuna", theme: "Chibi", src: "/characters/yuna.svg" },
  { id: "kai", name: "Kai", theme: "Chibi", src: "/characters/kai.svg" },
  { id: "mei", name: "Mei", theme: "Chibi", src: "/characters/mei.svg" },
  { id: "leo", name: "Leo", theme: "Chibi", src: "/characters/leo.svg" },
  { id: "ayu", name: "Ayu", theme: "Chibi", src: "/characters/ayu.svg" },
  { id: "raka", name: "Raka", theme: "Chibi", src: "/characters/raka.svg" },
  { id: "lala", name: "Lala", theme: "Chibi", src: "/characters/lala.svg" },
  { id: "tama", name: "Tama", theme: "Chibi", src: "/characters/tama.svg" },
  { id: "vina", name: "Vina", theme: "Chibi", src: "/characters/vina.svg" },
  { id: "bima", name: "Bima", theme: "Chibi", src: "/characters/bima.svg" },
  // Hewan
  { id: "kucing", name: "Kucing", theme: "Hewan", src: "/characters/kucing.png" },
  { id: "anjing", name: "Anjing", theme: "Hewan", src: "/characters/anjing.png" },
  { id: "kelinci", name: "Kelinci", theme: "Hewan", src: "/characters/kelinci.png" },
  { id: "kura", name: "Kura", theme: "Hewan", src: "/characters/kura.svg" },
  // Jajanan
  { id: "donat", name: "Donat", theme: "Jajanan", src: "/characters/donat.png" },
  { id: "bakpao", name: "Bakpao", theme: "Jajanan", src: "/characters/bakpao.png" },
  { id: "martabak", name: "Martabak", theme: "Jajanan", src: "/characters/martabak.png" },
  { id: "esteh", name: "Es Teh", theme: "Jajanan", src: "/characters/esteh.png" },
  // Langit
  { id: "bulan", name: "Bulan", theme: "Langit", src: "/characters/bulan.png" },
  { id: "matahari", name: "Matahari", theme: "Langit", src: "/characters/matahari.png" },
  { id: "bintang", name: "Bintang", theme: "Langit", src: "/characters/bintang.png" },
  { id: "saturnus", name: "Saturnus", theme: "Langit", src: "/characters/saturnus.svg" },
  // Hutan
  { id: "rubah", name: "Rubah", theme: "Hutan", src: "/characters/rubah.svg" },
  { id: "panda", name: "Panda", theme: "Hutan", src: "/characters/panda.svg" },
  { id: "burung", name: "Burung Hantu", theme: "Hutan", src: "/characters/burung.svg" },
  { id: "rusa", name: "Rusa", theme: "Hutan", src: "/characters/rusa.svg" },
  // Laut
  { id: "paus", name: "Paus", theme: "Laut", src: "/characters/paus.svg" },
  { id: "gurita", name: "Gurita", theme: "Laut", src: "/characters/gurita.svg" },
  { id: "ubur", name: "Ubur-ubur", theme: "Laut", src: "/characters/ubur.svg" },
  { id: "anjinglaut", name: "Anjing Laut", theme: "Laut", src: "/characters/anjinglaut.svg" },
  // Buah
  { id: "stroberi", name: "Stroberi", theme: "Buah", src: "/characters/stroberi.svg" },
  { id: "persik", name: "Persik", theme: "Buah", src: "/characters/persik.svg" },
  { id: "semangka", name: "Semangka", theme: "Buah", src: "/characters/semangka.svg" },
  { id: "jeruk", name: "Jeruk", theme: "Buah", src: "/characters/jeruk.svg" },
  // Seram
  { id: "hantu", name: "Hantu", theme: "Seram", src: "/characters/hantu.svg" },
  { id: "labu", name: "Labu", theme: "Seram", src: "/characters/labu.svg" },
  { id: "kelelawar", name: "Kelelawar", theme: "Seram", src: "/characters/kelelawar.svg" },
  { id: "kucinghitam", name: "Kucing Sihir", theme: "Seram", src: "/characters/kucinghitam.svg" },
  // Musik
  { id: "gitar", name: "Gitar", theme: "Musik", src: "/characters/gitar.svg" },
  { id: "mikrofon", name: "Mikrofon", theme: "Musik", src: "/characters/mikrofon.svg" },
  { id: "kaset", name: "Kaset", theme: "Musik", src: "/characters/kaset.svg" },
  { id: "piano", name: "Piano", theme: "Musik", src: "/characters/piano.svg" },
  // Olahraga
  { id: "bola", name: "Bola", theme: "Olahraga", src: "/characters/bola.svg" },
  { id: "basket", name: "Basket", theme: "Olahraga", src: "/characters/basket.svg" },
  { id: "raket", name: "Shuttlecock", theme: "Olahraga", src: "/characters/raket.svg" },
  { id: "medali", name: "Medali", theme: "Olahraga", src: "/characters/medali.svg" },
  // Profesi
  { id: "astronot", name: "Astronot", theme: "Profesi", src: "/characters/astronot.svg" },
  { id: "koki", name: "Koki", theme: "Profesi", src: "/characters/koki.svg" },
  { id: "dokter", name: "Dokter", theme: "Profesi", src: "/characters/dokter.svg" },
  { id: "pelukis", name: "Pelukis", theme: "Profesi", src: "/characters/pelukis.svg" },
  // Gadget
  { id: "robot", name: "Robot", theme: "Gadget", src: "/characters/robot.svg" },
  { id: "ufo", name: "UFO", theme: "Gadget", src: "/characters/ufo.svg" },
  { id: "gamepad", name: "Gamepad", theme: "Gadget", src: "/characters/gamepad.svg" },
  { id: "kamera", name: "Kamera", theme: "Gadget", src: "/characters/kamera.svg" },
  // Kafe
  { id: "croissant", name: "Croissant", theme: "Kafe", src: "/characters/croissant.svg" },
  { id: "matcha", name: "Matcha", theme: "Kafe", src: "/characters/matcha.svg" },
  { id: "waffle", name: "Waffle", theme: "Kafe", src: "/characters/waffle.svg" },
  { id: "eskopi", name: "Es Kopi", theme: "Kafe", src: "/characters/eskopi.svg" },
  // Nusantara
  { id: "komodo", name: "Komodo", theme: "Nusantara", src: "/characters/komodo.svg" },
  { id: "orangutan", name: "Orangutan", theme: "Nusantara", src: "/characters/orangutan.svg" },
  { id: "cendrawasih", name: "Cendrawasih", theme: "Nusantara", src: "/characters/cendrawasih.svg" },
  { id: "monas", name: "Monas", theme: "Nusantara", src: "/characters/monas.svg" },
];

export function getCharacter(id: string): CharacterDef {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
}

const cutoutCache = new Map<string, Promise<HTMLCanvasElement>>();

/**
 * Loads a character image, removes its pure-white exterior background via
 * border flood-fill (with 1px feathering), and crops tightly to content.
 */
export function loadCharacterCutout(id: string): Promise<HTMLCanvasElement> {
  const cached = cutoutCache.get(id);
  if (cached) return cached;

  const def = getCharacter(id);
  const promise = new Promise<HTMLCanvasElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const w = 320;
      const h = 320;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) {
        reject(new Error("Canvas unavailable"));
        return;
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);

      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;
      const visited = new Uint8Array(w * h);

      const isBgWhite = (idx: number) => {
        const o = idx * 4;
        return data[o] > 235 && data[o + 1] > 235 && data[o + 2] > 235;
      };

      const queue = new Int32Array(w * h);
      let head = 0;
      let tail = 0;

      const push = (x: number, y: number) => {
        if (x < 0 || y < 0 || x >= w || y >= h) return;
        const idx = y * w + x;
        if (visited[idx]) return;
        if (!isBgWhite(idx)) return;
        visited[idx] = 1;
        queue[tail++] = idx;
      };

      for (let x = 0; x < w; x++) {
        push(x, 0);
        push(x, h - 1);
      }
      for (let y = 0; y < h; y++) {
        push(0, y);
        push(w - 1, y);
      }

      while (head < tail) {
        const idx = queue[head++];
        data[idx * 4 + 3] = 0;
        const x = idx % w;
        const y = (idx - x) / w;
        push(x - 1, y);
        push(x + 1, y);
        push(x, y - 1);
        push(x, y + 1);
      }

      // 1px soft feather along cutout edge
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const idx = y * w + x;
          if (visited[idx]) continue;
          const adjBg =
            visited[idx - 1] || visited[idx + 1] || visited[idx - w] || visited[idx + w];
          if (adjBg) {
            const o = idx * 4;
            const lum = (data[o] + data[o + 1] + data[o + 2]) / 3;
            if (lum > 215) {
              data[o + 3] = Math.round(((255 - lum) / 40) * 255);
            }
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);

      // Crop tight bounding box with small padding
      let minX = w;
      let minY = h;
      let maxX = 0;
      let maxY = 0;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (data[(y * w + x) * 4 + 3] > 20) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }

      if (maxX <= minX || maxY <= minY) {
        resolve(canvas);
        return;
      }

      const pad = 6;
      const bw = maxX - minX + 1;
      const bh = maxY - minY + 1;
      const side = Math.max(bw, bh) + pad * 2;
      const cropped = document.createElement("canvas");
      cropped.width = side;
      cropped.height = side;
      const cctx = cropped.getContext("2d")!;
      cctx.drawImage(
        canvas,
        minX,
        minY,
        bw,
        bh,
        (side - bw) / 2,
        side - bh - pad,
        bw,
        bh
      );
      resolve(cropped);
    };
    img.onerror = () => reject(new Error(`Gagal memuat karakter ${def.name}`));
    img.src = def.src;
  });

  cutoutCache.set(id, promise);
  return promise;
}
