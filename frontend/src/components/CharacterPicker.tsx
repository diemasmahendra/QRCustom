import { useState } from "react";
import { ChevronDown, Move } from "lucide-react";
import { CHARACTERS } from "../assets/characters";
import { STRINGS, type Lang } from "../i18n/strings";
import type { DesignState } from "../state/design";

interface CharacterPickerProps {
  design: DesignState;
  lang: Lang;
  onChange: (patch: Partial<DesignState>) => void;
  onOpenModal: () => void;
}

export function CharacterPicker({
  design,
  lang,
  onChange,
  onOpenModal,
}: CharacterPickerProps) {
  const t = STRINGS[lang];
  const [posOpen, setPosOpen] = useState(false);

  // Always show Hana, Nori, Momo — or swap 3rd slot if a different character is chosen
  const defaultThree = CHARACTERS.slice(0, 3);
  const visibleThree = defaultThree.some((c) => c.id === design.characterId)
    ? defaultThree
    : [
        defaultThree[0],
        defaultThree[1],
        CHARACTERS.find((c) => c.id === design.characterId) ?? defaultThree[2],
      ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
        <button
          type="button"
          className="qd-toggle"
          data-on={design.characterOn ? "true" : "false"}
          aria-label="Toggle Karakter"
          onClick={() => onChange({ characterOn: !design.characterOn })}
        />
        <span className="qd-section-label">{t.character}</span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: 8,
          opacity: design.characterOn ? 1 : 0.48,
        }}
      >
        {visibleThree.map((ch) => (
          <button
            key={ch.id}
            type="button"
            className="qd-tile"
            data-selected={design.characterOn && design.characterId === ch.id ? "true" : "false"}
            onClick={() => onChange({ characterOn: true, characterId: ch.id })}
          >
            <img
              src={ch.src}
              alt={ch.name}
              style={{ width: 48, height: 48, objectFit: "contain" }}
            />
            <span style={{ fontSize: 11.5, fontWeight: 600 }}>{ch.name}</span>
          </button>
        ))}

        <button
          type="button"
          className="qd-tile qd-tile-dashed"
          onClick={onOpenModal}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: "#fff4d6",
              border: "1.5px solid #1b1920",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
            }}
          >
            🐾
          </div>
          <span
            style={{
              fontSize: 11.5,
              fontWeight: 600,
              display: "inline-flex",
              alignItems: "center",
              gap: 2,
            }}
          >
            {t.more} <ChevronDown size={12} />
          </span>
        </button>
      </div>

      <button
        type="button"
        className="qd-link"
        onClick={() => setPosOpen((v) => !v)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          alignSelf: "flex-start",
          color: "var(--focus)",
        }}
      >
        <Move size={13} />
        {t.sizeAndPos} {posOpen ? "−" : "+"}
      </button>

      {posOpen && (
        <div
          style={{
            border: "1.5px solid var(--border)",
            borderRadius: 11,
            padding: "10px 12px",
            background: "var(--sub-bg)",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <label style={{ fontSize: 12, fontWeight: 600 }}>
            {t.size} <span style={{ float: "right", color: "var(--faint)" }}>{design.charSize}%</span>
            <input
              type="range"
              className="qd-range"
              min={60}
              max={140}
              value={design.charSize}
              onChange={(e) => onChange({ charSize: Number(e.target.value) })}
            />
          </label>
          <label style={{ fontSize: 12, fontWeight: 600 }}>
            {t.horizontal}{" "}
            <span style={{ float: "right", color: "var(--faint)" }}>{design.charX}%</span>
            <input
              type="range"
              className="qd-range"
              min={-50}
              max={50}
              value={design.charX}
              onChange={(e) => onChange({ charX: Number(e.target.value) })}
            />
          </label>
          <label style={{ fontSize: 12, fontWeight: 600 }}>
            {t.vertical} <span style={{ float: "right", color: "var(--faint)" }}>{design.charY}%</span>
            <input
              type="range"
              className="qd-range"
              min={-50}
              max={50}
              value={design.charY}
              onChange={(e) => onChange({ charY: Number(e.target.value) })}
            />
          </label>
          <button
            type="button"
            className="qd-pill-soft"
            style={{ alignSelf: "flex-end" }}
            onClick={() => onChange({ charSize: 100, charX: 0, charY: 0 })}
          >
            {t.autoPosition}
          </button>
        </div>
      )}
    </div>
  );
}
