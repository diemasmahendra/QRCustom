import { Shuffle } from "lucide-react";
import { getCharacter } from "../assets/characters";
import { STRINGS, type Lang } from "../i18n/strings";
import type { DesignState, DoodleDensity, ModuleStyle } from "../state/design";

interface DoodleControlProps {
  design: DesignState;
  lang: Lang;
  onChange: (patch: Partial<DesignState>) => void;
}

export function DoodleControl({ design, lang, onChange }: DoodleControlProps) {
  const t = STRINGS[lang];
  const themeLabel =
    design.doodleThemeOverride === "Romantic"
      ? "Romantic"
      : getCharacter(design.characterId).theme;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
        <button
          type="button"
          className="qd-toggle"
          data-on={design.doodlesOn ? "true" : "false"}
          aria-label="Toggle Doodle"
          onClick={() => onChange({ doodlesOn: !design.doodlesOn })}
        />
        <span className="qd-section-label">{t.doodles}</span>
        <span style={{ fontSize: 12.5, fontWeight: 600, color: "var(--focus)" }}>
          {themeLabel}
        </span>
      </div>

      {/* Full-width Module Style bar */}
      <div
        className="qd-seg"
        style={{
          borderRadius: 11,
          display: "grid",
          gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
          width: "100%",
        }}
      >
        {(
          [
            ["sketch", t.sketch],
            ["marker", t.marker],
            ["icons", t.icons],
            ["emote", t.emote],
            ["dots", t.dots],
          ] as [ModuleStyle, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            data-selected={(design.moduleStyle ?? "sketch") === id ? "true" : "false"}
            onClick={() => onChange({ moduleStyle: id })}
            style={{ padding: "6px 4px", fontSize: 12, textAlign: "center" }}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        className="qd-doodle-row"
        style={{
          opacity: design.doodlesOn ? 1 : 0.5,
        }}
      >
        <div className="qd-seg">
          {(
            [
              ["few", t.few],
              ["some", t.some],
              ["lots", t.lots],
            ] as [DoodleDensity, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              data-selected={design.doodleDensity === id ? "true" : "false"}
              onClick={() => onChange({ doodlesOn: true, doodleDensity: id })}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="qd-shuffle"
          onClick={() =>
            onChange({ doodleSeed: Math.floor(Math.random() * 1000000) })
          }
        >
          <Shuffle size={15} />
          {t.shuffle}
        </button>
      </div>
    </div>
  );
}
