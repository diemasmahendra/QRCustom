# QRmaker — Custom QR & QRIS Studio + Render API

**QRmaker** adalah aplikasi web & REST API untuk membuat **QR Code** dan **QRIS** bergaya artistik (doodle sketsa, stiker karakter kawaii, teks tulisan tangan, warna bebas, dan animasi) yang dibangun dengan **Rust (WASM + Axum)** dan **React + TypeScript + Tailwind CSS**.

🌐 **Live Web & API**: **https://rebel.ai.id**

---

## Tampilan Web Studio

![QRmaker Web Studio](docs/preview-web.png)

### Contoh Hasil Render API

| Kawaii (`preset=kawaii`) | Pastel (`preset=pastel`) | Spooky (`preset=spooky`) |
| :---: | :---: | :---: |
| <img src="docs/qr-kawaii.png" width="210" alt="Kawaii QR" /> | <img src="docs/qr-pastel.png" width="210" alt="Pastel QR" /> | <img src="docs/qr-spooky.png" width="210" alt="Spooky QR" /> |

---

## Fitur Utama

- **68 Stiker Karakter Bawaan** across 14 tema (Chibi, Hewan, Jajanan, Nusantara, Langit, Kafe, Olahraga, Profesi, dll.) dengan penghapusan latar belakang otomatis & penempatan adaptif anti-nabrak pola penting QR.
- **6 Gaya Modul QR**: `Sketsa` (`doodle`), `Spidol` (`marker`), `Ikon` (`icons`), `Emot` (`emote`), `Titik` (`dots`), dan `Classic`.
- **26+ Preset Gaya Instan**: `Kawaii`, `Minimal`, `Pastel`, `Sketchbook`, `Romantic`, `Midnight`, `Emoji Party`, `Kafe`, `Nusantara`, `Ocean`, `Forest`, `Spooky`, `Fruity`, `Gamer`, dll.
- **Tulisan Tangan di Dalam QR**: 6 pilihan font (`Marker`, `Loop`, `Round`, `Tall`, `Pop`, `Slab`) + chip emoji cepat, dijaga agar tidak melewati batas *Reed-Solomon error correction*.
- **Dukungan QRIS Lengkap**:
  - Import gambar QRIS atau tempel payload QRIS mentah.
  - Ubah QRIS statis menjadi dinamis dengan nominal (`amount`) & biaya (`fee`), otomatis hitung ulang **CRC-16**.
  - **Android Fix** (menjaga grid asli, versi, padding, dan EC level QRIS agar tetap lancar di seluruh aplikasi m-banking / e-wallet).
- **Verifikasi Scan Otomatis (`6/6`)**: Diuji dengan `jsQR`, `ZXing` (normal + terbalik), multi-resolusi (`640`, `456`, `375`, `308` px), dan pengecekan *cell-center grid*.
- **Export Multi-Format**: `PNG`, `SVG`, `MP4`, dan `GIF` animasi menggambar (*live replay*).
- **Responsif Android & Desktop**, **Dark / Light Mode**, serta bahasa **Indonesia & English**.

---

## Cara Menggunakan Web Studio

1. Buka **https://rebel.ai.id**.
2. Masukkan **Link / Teks** tujuan, atau klik **Import QR** / **QRIS** untuk mengimpor kode QRIS toko kamu.
3. Pilih **Karakter** (atau atur *Ukuran & posisi*), aktifkan **Tulisan tangan** (misal `"bayar di sini!"`), lalu pilih **Gaya Modul** (`Sketsa`, `Spidol`, `Ikon`, `Emot`, `Titik`) dan **Doodle**.
4. Pastikan lencana di bawah preview menunjukkan **`Cek scan lolos · 6/6`**.
5. Klik **Export QR** untuk mengunduh dalam format `PNG`, `SVG`, `MP4`, atau `GIF`.

---

## Dokumentasi Render API (`v1`)

Semua endpoint di bawah ini bisa dipanggil langsung dari backend, bot WhatsApp/Telegram, website checkout, maupun tag `<img src="..." />`.

### Daftar Endpoint

| Method | Endpoint | Fungsi |
| :--- | :--- | :--- |
| `GET` / `POST` | `/api/v1/qr/render` | Render QR custom (`png`, `svg`, `json`) |
| `GET` / `POST` | `/api/v1/qris/render` | Konversi QRIS dinamis (`amount`) + render custom (`png`, `svg`, `json`) |
| `GET` | `/api/v1/styles` | Daftar seluruh preset gaya & gaya modul yang tersedia |
| `POST` | `/api/qris/parse` | Baca info merchant, kota, NMID, dan validasi CRC-16 QRIS |
| `POST` | `/api/qris/convert` | Konversi payload QRIS statis ke dinamis (string TLV + CRC-16) |
| `POST` | `/api/scannability` | Cek rasio kontras warna tinta (`fg_hex`) dan kertas (`bg_hex`) |
| `GET` | `/api/openapi.json` | Spesifikasi OpenAPI 3.0.3 |
| `GET` | `/api/health` | Status kesehatan server |

> **Catatan Produksi**: Endpoint `/api/v1/*` memiliki *rate limit* **60 request/menit per IP**, header `Cache-Control: public, max-age=86400` untuk request `GET`, dan opsional proteksi `QRMAKER_API_KEY` (`X-API-Key` atau `?api_key=...`) jika diaktifkan di environment variable.

### Parameter Render (`/api/v1/qr/render` & `/api/v1/qris/render`)

| Parameter | Tipe | Default | Keterangan |
| :--- | :--- | :--- | :--- |
| `data` / `raw` | `string` | *(wajib)* | `data` untuk QR teks/URL, `raw` untuk payload QRIS |
| `amount` | `number` | `null` | *(Khusus QRIS)* Nominal dinamis dalam Rupiah (misal `25000`) |
| `format` | `string` | `"svg"` | `"png"`, `"svg"`, atau `"json"` |
| `preset` | `string` | `null` | `"kawaii"`, `"minimal"`, `"pastel"`, `"sketchbook"`, `"romantic"`, `"midnight"`, `"emoji-party"`, `"kafe"`, `"nusantara"`, `"ocean"`, `"forest"`, `"spooky"`, `"fruity"`, `"gamer"` |
| `style` | `string` | `"doodle"` | `"doodle"`, `"marker"`, `"icons"`, `"emote"`, `"dots"`, `"classic"` |
| `ink` | `string` | `"#1b1920"` | Warna tinta dalam format hex |
| `ink2` | `string` | `null` | Warna tinta ke-2 untuk gradasi diagonal (`"#8900d5"`) |
| `paper` | `string` | `"#ffffff"` | Warna kertas/latar dalam format hex |
| `frame_style` | `string` | `"none"` | Bingkai luar: `"none"`, `"bottom"`, `"top"`, `"balloon"`, `"ribbon"`, `"phone"` |
| `frame_text` | `string` | `"SCAN ME"` | Teks label pada bingkai luar |
| `eye_outer` | `string` | `"rounded"` | Bentuk bingkai mata QR: `"rounded"`, `"square"`, `"circle"`, `"leaf"`, `"drop"`, `"flower"` |
| `eye_inner` | `string` | `"rounded"` | Bentuk pusat mata QR: `"rounded"`, `"square"`, `"circle"`, `"leaf"`, `"drop"`, `"flower"` |
| `character_id` | `string` | `null` | ID karakter (`"hana"`, `"nori"`, `"momo"`, `"astronot"`, `"komodo"`, `"none"`, dll.) |
| `char_size` | `number` | `100` | Skala ukuran karakter (`50` – `145`) |
| `char_x` / `char_y` | `number` | `0` | Offset posisi karakter (`-100` – `100`) |
| `hand_text` | `string` | `null` | Teks tulisan tangan di dalam QR (maks. 20 karakter) |
| `hand_font` | `string` | `"marker"` | `"marker"`, `"loop"`, `"round"`, `"tall"`, `"pop"`, `"slab"` |
| `doodles` | `boolean` | `true` | Tampilkan ikon doodle berwarna di celah aman |
| `doodle_density` | `string` | `"some"` | `"few"`, `"some"`, `"lots"` |
| `seed` | `number` | `42` | Seed acak untuk variasi gaya modul & doodle |
| `size` | `number` | `720` | Lebar output dalam piksel (`200` – `2048`) |

### Contoh Pemakaian

#### 1. Embed langsung di HTML (`<img src="...">`)
```html
<img
  src="https://rebel.ai.id/api/v1/qr/render?data=https://rebel.ai.id&format=png&preset=kawaii&hand_text=scan%20me!"
  alt="QRmaker Kawaii"
  width="320"
/>
```

#### 2. cURL (QRIS Dinamis Rp 25.000)
```bash
curl -X POST "https://rebel.ai.id/api/v1/qris/render" \
  -H "Content-Type: application/json" \
  -d '{
    "raw": "000201010211...",
    "amount": 25000,
    "format": "png",
    "preset": "nusantara",
    "hand_text": "BAYAR DI SINI!",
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
        "hand_text": "NGOPI DULU",
        "size": 720,
    },
)
with open("qris-kafe.png", "wb") as f:
    f.write(res.content)
```

---

## Menjalankan Secara Lokal & Deploy

### Prasyarat
- **Rust** (stable) + target `wasm32-unknown-unknown`
- **Node.js 20+**

### Build & Jalankan Lokal
```bash
# 1. Build frontend
cd frontend
npm ci
npm run build
cd ..

# 2. Jalankan Rust Axum server (http://localhost:8080)
cargo run --release -p qr-server
```

### Deploy dengan Docker / Render
Repo ini sudah dilengkapi [`Dockerfile`](Dockerfile) (multi-stage build Node + Rust) dan [`render.yaml`](render.yaml) untuk deployment 1-klik di Render.

---

## Kredit

Dibuat oleh **[@diemasmahendra](https://github.com/diemasmahendra)** (`@rebelocean`).

Jika proyek ini bermanfaat, silakan beri ⭐ pada repository **[github.com/diemasmahendra/QRCustom](https://github.com/diemasmahendra/QRCustom)**!
