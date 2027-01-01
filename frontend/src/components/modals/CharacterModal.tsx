import { useState } from "react";
import { Search } from "lucide-react";
import {
  CHARACTERS,
  CHARACTER_THEMES,
  type CharacterTheme,
} from "../../assets/characters";
import type { Lang } from "../../i18n/strings";
import { ModalShell } from "./ModalShell";

interface CharacterModalProps {
  selectedId: string;
  lang?: Lang;
  onSelect: (id: string) => void;
  onClose: () => void;
}

export function CharacterModal({
  selectedId,
  lang = "id",
  onSelect,
  onClose,
}: CharacterModalProps) {
  const isEn = lang === "en";
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState<CharacterTheme | "Semua">("Semua");

  const filtered = CHARACTERS.filter((c) => {
    const matchTheme = theme === "Semua" || c.theme === theme;
    const matchQ = c.name.toLowerCase().includes(query.trim().toLowerCase());
    return matchTheme && matchQ;
  });

  return (
    <ModalShell
      title={isEn ? "Choose a character" : "Pilih karakter"}
      subtitle={
        isEn
          ? "Original kawaii sticker characters ready to embed inside your QR."
          : "Semua karakter orisinal bergaya stiker kawaii, siap dipakai di dalam QR."
      }
      maxWidth={600}
      onClose={onClose}
    >
      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        <div className="qd-input-wrap" style={{ flex: 1 }}>
          <Search size={15} color="var(--faint)" />
          <input
            className="qd-input"
            placeholder={isEn ? "Search character..." : "Cari karakter..."}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          value={theme}
          onChange={(e) => setTheme(e.target.value as CharacterTheme | "Semua")}
          style={{
            border: "1.5px solid var(--border)",
            borderRadius: 11,
            padding: "8px 12px",
            fontSize: 13.5,
            fontWeight: 600,
            background: "var(--sub-bg)",
            color: "var(--ink)",
          }}
        >
          <option value="Semua">{isEn ? "All themes" : "Semua tema"}</option>
          {CHARACTER_THEMES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: 10,
        }}
      >
        {filtered.map((ch) => (
          <button
            key={ch.id}
            type="button"
            className="qd-tile"
            data-selected={ch.id === selectedId ? "true" : "false"}
            onClick={() => {
              onSelect(ch.id);
              onClose();
            }}
            style={{ padding: "10px 6px" }}
          >
            <img
              src={ch.src}
              alt={ch.name}
              style={{ width: 68, height: 68, objectFit: "contain" }}
            />
            <span style={{ fontSize: 12.5, fontWeight: 700 }}>{ch.name}</span>
            <span style={{ fontSize: 10.5, color: "var(--faint)" }}>{ch.theme}</span>
          </button>
        ))}
      </div>
    </ModalShell>
  );
}
