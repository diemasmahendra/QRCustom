# QRmaker — Custom QR & QRIS Studio + Render API

**QRmaker** is a web studio and REST API for creating artistic, scannable **QR codes** and **Indonesian QRIS** (doodle sketch strokes, kawaii character stickers, handwritten notes, custom outer frames, eye shapes, gradients, and animations), built with **Rust (WASM + Axum)** and **React + TypeScript + Tailwind CSS**.

🌐 **Live Web & API**: **https://rebel.ai.id**

---

## Web Studio Preview

![QRmaker Web Studio](docs/preview-web.png)

### Render API Output Examples

| Kawaii (`preset=kawaii`) | Pastel (`preset=pastel`) | Spooky (`preset=spooky`) |
| :---: | :---: | :---: |
| <img src="docs/qr-kawaii.png" width="210" alt="Kawaii QR" /> | <img src="docs/qr-pastel.png" width="210" alt="Pastel QR" /> | <img src="docs/qr-spooky.png" width="210" alt="Spooky QR" /> |

---

## Key Features

- **68 Built-in Character Stickers** across 14 themes (Chibi, Animals, Snacks, Nusantara, Sky, Cafe, Sports, Professions, etc.) with automatic transparent background removal and adaptive non-overlapping placement.
- **6 Module Styles**: `Sketch` (`doodle`), `Marker` (`marker`), `Icons` (`icons`), `Emote` (`emote`), `Dots` (`dots`), and `Classic`.
- **Outer Frames & Eye Shapes**: `bottom`, `top`, `balloon`, `ribbon`, and `phone` frames with custom `"SCAN ME"` labels; `rounded`, `square`, `circle`, `leaf`, `drop`, and `flower` finder eye shapes; plus **2-color diagonal ink gradients**.
- **26+ Instant Style Presets**: `Kawaii`, `Minimal`, `Pastel`, `Sketchbook`, `Romantic`, `Midnight`, `Emoji Party`, `Kafe`, `Nusantara`, `Ocean`, `Forest`, `Spooky`, `Fruity`, `Gamer`, and more.
- **Inline Handwritten Notes**: 6 handwritten fonts (`Marker`, `Loop`, `Round`, `Tall`, `Pop`, `Slab`) + quick emoji chips, strictly bounded within the Reed-Solomon error correction budget.
- **Full QRIS Support**:
  - Import any QRIS image or paste a raw QRIS payload.
  - Convert static QRIS to dynamic QRIS with custom `amount` & `fee`, automatically recalculating **CRC-16**.
  - **Android Fix** (preserves the original QRIS grid, version, padding, and error correction level for reliable scanning across banking & e-wallet apps).
- **Automated Scan Verification (`6/6`)**: Tested against `jsQR`, `ZXing` (normal + 180° rotated), multi-resolution (`640`, `456`, `375`, `308` px), and cell-center grid matching.
- **Multi-Format Export**: `PNG`, `SVG`, `MP4`, and animated `GIF` (*live draw replay*).
- **Responsive Android & Desktop UI**, **Dark / Light Mode**, and **English / Indonesian** i18n.

---

## How to Use the Web Studio

1. Open **https://rebel.ai.id**.
2. Enter your destination **Link or text**, or click **Import QR** / **QRIS** to load an existing merchant QRIS.
3. Choose a **Character** (and optionally adjust *Size & position*), toggle **Handwritten** text (e.g. `"scan me!"` or `"pay here!"`), pick a **Module Style**, **Doodles**, **Frame, Eye & Gradient**, and **Colors**.
4. Verify the status badge below the preview shows **`Scan checks passed · 6/6`**.
5. Click **Export QR** to download as `PNG`, `SVG`, `MP4`, or `GIF`.

---

## Render API Documentation (`v1`)

Call the REST API directly from your backend, WhatsApp/Telegram bot, checkout page, or HTML `<img src="..." />` tag.

### Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` / `POST` | `/api/v1/qr/render` | Render a styled QR code (`png`, `svg`, `json`) |
| `GET` / `POST` | `/api/v1/qris/render` | Convert static QRIS with dynamic `amount` + render styled QRIS (`png`, `svg`, `json`) |
| `GET` | `/api/v1/styles` | List all available style presets and module styles |
| `POST` | `/api/qris/parse` | Parse QRIS merchant name, city, NMID, and validate CRC-16 |
| `POST` | `/api/qris/convert` | Convert static QRIS to dynamic QRIS payload string |
| `POST` | `/api/scannability` | Check foreground/background color contrast ratio |
| `GET` | `/api/openapi.json` | OpenAPI 3.0.3 specification |
| `GET` | `/api/health` | Server health check |

> **Production Notes**: `/api/v1/*` endpoints include per-IP rate limiting (**60 requests/min**), `Cache-Control: public, max-age=86400` on `GET` image responses, and optional `QRMAKER_API_KEY` protection (`X-API-Key` header or `?api_key=...` query param) when set via environment variable.

### Render Parameters (`/api/v1/qr/render` & `/api/v1/qris/render`)

| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `data` / `raw` | `string` | *(required)* | `data` for URL/text QR, `raw` for QRIS payload |
| `amount` | `number` | `null` | *(QRIS only)* Dynamic payment amount in IDR (e.g. `25000`) |
| `format` | `string` | `"svg"` | `"png"`, `"svg"`, or `"json"` |
| `preset` | `string` | `null` | `"kawaii"`, `"minimal"`, `"pastel"`, `"sketchbook"`, `"romantic"`, `"midnight"`, `"emoji-party"`, `"kafe"`, `"nusantara"`, `"ocean"`, `"forest"`, `"spooky"`, `"fruity"`, `"gamer"` |
| `style` | `string` | `"doodle"` | `"doodle"`, `"marker"`, `"icons"`, `"emote"`, `"dots"`, `"classic"` |
| `ink` | `string` | `"#1b1920"` | Primary foreground hex color |
| `ink2` | `string` | `null` | Optional secondary hex color for diagonal gradient (e.g. `"#8900d5"`) |
| `paper` | `string` | `"#ffffff"` | Background hex color |
| `frame_style` | `string` | `"none"` | Outer frame: `"none"`, `"bottom"`, `"top"`, `"balloon"`, `"ribbon"`, `"phone"` |
| `frame_text` | `string` | `"SCAN ME"` | Outer frame label text |
| `eye_outer` | `string` | `"rounded"` | Finder border shape: `"rounded"`, `"square"`, `"circle"`, `"leaf"`, `"drop"`, `"flower"` |
| `eye_inner` | `string` | `"rounded"` | Finder center shape: `"rounded"`, `"square"`, `"circle"`, `"leaf"`, `"drop"`, `"flower"` |
| `character_id` | `string` | `null` | Character ID (`"hana"`, `"nori"`, `"momo"`, `"astronot"`, `"komodo"`, `"none"`, etc.) |
| `char_size` | `number` | `100` | Character scale (`50` – `145`) |
| `char_x` / `char_y` | `number` | `0` | Character position offset (`-100` – `100`) |
| `hand_text` | `string` | `null` | Inline handwritten text inside the QR (up to 20 chars) |
| `hand_font` | `string` | `"marker"` | `"marker"`, `"loop"`, `"round"`, `"tall"`, `"pop"`, `"slab"` |
| `doodles` | `boolean` | `true` | Render colorful vector doodles in safe empty pockets |
| `doodle_density` | `string` | `"some"` | `"few"`, `"some"`, `"lots"` |
| `seed` | `number` | `42` | Deterministic seed for module & doodle variation |
| `size` | `number` | `720` | Output width in pixels (`200` – `2048`) |

### Code Examples

#### 1. Direct HTML Embed (`<img src="...">`)
```html
<img
  src="https://rebel.ai.id/api/v1/qr/render?data=https://rebel.ai.id&format=png&preset=kawaii&hand_text=scan%20me!"
  alt="QRmaker Kawaii"
  width="320"
/>
```

#### 2. cURL (Dynamic QRIS — Rp 25,000)
```bash
curl -X POST "https://rebel.ai.id/api/v1/qris/render" \
  -H "Content-Type: application/json" \
  -d '{
    "raw": "000201010211...",
    "amount": 25000,
    "format": "png",
    "preset": "nusantara",
    "hand_text": "PAY HERE!",
    "size": 720
  }' \
  --output qris-25k.png
```

#### 3. JavaScript (`fetch`)
```javascript
const res = await fetch("https://rebel.ai.id/api/v1/qr/render", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    data: "https://rebel.ai.id",
    format: "png",
    style: "dots",
    frame_style: "balloon",
    frame_text: "SCAN ME",
    eye_outer: "leaf",
    eye_inner: "leaf",
    ink: "#211933",
    ink2: "#8900d5",
    character_id: "astronot",
    hand_text: "to the moon!",
    hand_font: "slab",
    size: 720,
  }),
});
const blob = await res.blob();
const imageUrl = URL.createObjectURL(blob);
```

#### 4. Python (`requests`)
```python
import requests

res = requests.post(
    "https://rebel.ai.id/api/v1/qris/render",
    json={
        "raw": "000201010211...",
        "amount": 25000,
        "format": "png",
        "preset": "kafe",
        "hand_text": "COFFEE TIME",
        "size": 720,
    },
)
with open("qris-kafe.png", "wb") as f:
    f.write(res.content)
```

---

## Local Development & Deployment

### Prerequisites
- **Rust** (stable) + `wasm32-unknown-unknown` target
- **Node.js 20+**

### Build & Run Locally
```bash
# 1. Build frontend
cd frontend
npm ci
npm run build
cd ..

# 2. Run Rust Axum server (http://localhost:8080)
cargo run --release -p qr-server
```

### Deploy with Docker / Render
This repository includes a multi-stage [`Dockerfile`](Dockerfile) and [`render.yaml`](render.yaml) for 1-click deployment on Render.

---

## License

This project is licensed under the [MIT License](LICENSE).

## Credits

Made by **[@diemasmahendra](https://github.com/diemasmahendra)** (`@rebelocean`).

If you find this project useful, please give a ⭐ to **[github.com/diemasmahendra/QRCustom](https://github.com/diemasmahendra/QRCustom)**!
