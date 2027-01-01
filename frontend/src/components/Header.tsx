import { Code2, Folder, Globe, HelpCircle, Moon, Sun } from "lucide-react";
import { STRINGS, type Lang } from "../i18n/strings";

export type ThemeMode = "light" | "dark";

interface HeaderProps {
  theme: ThemeMode;
  lang: Lang;
  onToggleTheme: () => void;
  onToggleLang: () => void;
  onOpenDesigns: () => void;
  onOpenHelp: () => void;
  onOpenApi: () => void;
}

export function Header({
  theme,
  lang,
  onToggleTheme,
  onToggleLang,
  onOpenDesigns,
  onOpenHelp,
  onOpenApi,
}: HeaderProps) {
  const t = STRINGS[lang];
  const inkStroke = theme === "dark" ? "#f2effa" : "#1b1920";

  return (
    <header className="qd-header">
      <div
        className="qd-container"
        style={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <svg width="32" height="32" viewBox="0 0 34 34" aria-hidden="true">
            <rect x="2" y="2" width="12" height="12" rx="2.5" fill="none" stroke={inkStroke} strokeWidth="3.2" />
            <rect x="6" y="6" width="4" height="4" rx="0.8" fill={inkStroke} />
            <rect x="20" y="2" width="12" height="12" rx="2.5" fill="none" stroke={inkStroke} strokeWidth="3.2" />
            <rect x="24" y="6" width="4" height="4" rx="0.8" fill={inkStroke} />
            <rect x="2" y="20" width="12" height="12" rx="2.5" fill="none" stroke={inkStroke} strokeWidth="3.2" />
            <rect x="6" y="24" width="4" height="4" rx="0.8" fill={inkStroke} />
            <path
              d="M26 18l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z"
              fill="#a483ff"
              stroke={inkStroke}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
          <span className="qd-logo-text">QRmaker</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span
            className="hidden md:inline-flex"
            style={{ alignItems: "center", gap: 6, fontSize: 13, fontWeight: 500, color: "var(--ink)" }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "var(--green-dot)",
                display: "inline-block",
              }}
            />
            {t.runsLocally}
          </span>

          <button
            type="button"
            className="qd-pill"
            style={{ padding: "6px 11px", fontSize: 12.5 }}
            onClick={onToggleLang}
            title={lang === "id" ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
          >
            <Globe size={14} />
            {lang.toUpperCase()}
          </button>

          <button
            type="button"
            className="qd-pill"
            style={{ padding: 7, width: 34, height: 34, justifyContent: "center" }}
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "Light mode" : "Dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          <button className="qd-pill" onClick={onOpenDesigns}>
            <Folder size={15} />
            <span className="hidden sm:inline">{t.myDesigns}</span>
          </button>
          <button className="qd-pill" onClick={onOpenApi} title="Render API">
            <Code2 size={15} />
            <span className="hidden sm:inline">API</span>
          </button>
          <button className="qd-pill" onClick={onOpenHelp}>
            <HelpCircle size={15} />
            <span className="hidden sm:inline">{t.howItWorks}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
