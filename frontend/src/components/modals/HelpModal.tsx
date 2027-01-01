import type { Lang } from "../../i18n/strings";
import { ModalShell } from "./ModalShell";

interface HelpModalProps {
  lang?: Lang;
  onClose: () => void;
}

const SECTIONS_ID = [
  {
    title: "Import QR atau QRIS",
    body: "Unggah gambar PNG, JPEG, atau WebP (maks. 10 MB) untuk langsung membaca isi QR atau QRIS toko. Fitur Android fix mempertahankan grid asli dari gambar.",
  },
  {
    title: "Edit & export",
    body: "Semua proses berjalan 100% lokal di browser memakai Rust WebAssembly. Export ke PNG 1600px, SVG vektor, GIF animasi 640px, atau video MP4/WebM 1080p.",
  },
  {
    title: "Animasi gambar",
    body: "Klik Putar ulang untuk melihat proses menggambar modul QR & ilustrasi selama 5 detik. Centang Tampilkan grid untuk memperlihatkan garis bantu matriks QR.",
  },
  {
    title: "Desain QR",
    body: "Bebas atur karakter, ukuran & posisi, tulisan tangan, emoji, dan doodle. Sistem otomatis memperbaiki modul penting agar tetap dalam batas koreksi error Reed-Solomon.",
  },
  {
    title: "Warna & Dark Mode",
    body: "Pilih warna tinta gelap di atas kertas terang untuk kontras terbaik. Dark Mode hanya mengubah tampilan UI, menjaga kartu QR tetap terang agar mudah di-scan.",
  },
  {
    title: "Inspeksi grid",
    body: "Buka menu Lanjutan untuk beralih antara tampilan QR code, Sampling (titik pusat tiap modul), dan Struktur (Fixed, Data, Padding, Correction, Remainder).",
  },
];

const SECTIONS_EN = [
  {
    title: "Import QR or QRIS",
    body: "Upload PNG, JPEG, or WebP (max 10 MB) to decode any QR or store QRIS. Android fix preserves the exact original grid from the uploaded image.",
  },
  {
    title: "Edit & export",
    body: "Everything runs 100% locally in your browser via Rust WebAssembly. Export to 1600px PNG, vector SVG, 640px animated GIF, or 1080p MP4/WebM video.",
  },
  {
    title: "Drawing animation",
    body: "Click Replay to watch the 5-second QR & artwork drawing animation. Check Reveal grid to overlay the underlying QR matrix.",
  },
  {
    title: "Design your QR",
    body: "Customize characters, size & position, handwritten notes, emojis, and doodles. Reed-Solomon repair keeps every block within its error correction budget.",
  },
  {
    title: "Colors & Dark Mode",
    body: "Use dark ink on light paper for reliable scanning. Dark Mode styles the workspace UI while keeping the QR card bright for scanners.",
  },
  {
    title: "Inspect the grid",
    body: "Open Advanced to switch between QR code, Sampling, and Structure views (Fixed, Data, Padding, Correction, Remainder).",
  },
];

export function HelpModal({ lang = "id", onClose }: HelpModalProps) {
  const isEn = lang === "en";
  const sections = isEn ? SECTIONS_EN : SECTIONS_ID;
  return (
    <ModalShell
      title={isEn ? "How it works" : "Cara kerja"}
      subtitle={
        isEn
          ? "QRmaker blends doodle art with real QR error correction (Rust WASM)."
          : "QRmaker menggabungkan seni doodle dengan koreksi error QR asli (Rust WASM)."
      }
      maxWidth={560}
      onClose={onClose}
    >
      <div style={{ display: "grid", gap: 12 }}>
        {sections.map((s) => (
          <div
            key={s.title}
            style={{
              border: "1.5px solid var(--border)",
              borderRadius: 12,
              padding: "11px 14px",
              background: "var(--sub-bg)",
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{s.title}</div>
            <div style={{ fontSize: 13, lineHeight: 1.5, color: "var(--faint)" }}>{s.body}</div>
          </div>
        ))}
      </div>
    </ModalShell>
  );
}
