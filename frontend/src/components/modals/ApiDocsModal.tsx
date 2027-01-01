import { useState } from "react";
import { Check, Code2, Copy, ExternalLink, Play, X } from "lucide-react";
import { CHARACTERS } from "../../assets/characters";
import type { Lang } from "../../i18n/strings";
import { STYLE_PRESETS, type DesignState } from "../../state/design";

interface ApiDocsModalProps {
  lang: Lang;
  design: DesignState;
  onClose: () => void;
}

type SnippetTab = "curl" | "js" | "python";

export function ApiDocsModal({ lang, design, onClose }: ApiDocsModalProps) {
  const styleMap: Record<string, string> = {
    sketch: "doodle",
    marker: "marker",
    icons: "icons",
    emote: "emote",
    dots: "dots",
  };
  const initialStyle = styleMap[design.moduleStyle ?? "sketch"] ?? "doodle";

  const [tab, setTab] = useState<SnippetTab>("curl");
  const [copied, setCopied] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testData, setTestData] = useState(design.text || "https://example.com/");
  const [testStyle, setTestStyle] = useState(initialStyle);
  const [testCaption, setTestCaption] = useState(design.handOn ? design.handText : "SCAN ME!");
  const [testCharacter, setTestCharacter] = useState(design.characterOn ? design.characterId : "hana");
  const [testPreset, setTestPreset] = useState("none");
  const [previewSvg, setPreviewSvg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:8080";

  const presetLine = testPreset !== "none" ? `,"preset":"${testPreset}"` : "";
  const snippets: Record<SnippetTab, string> = {
    curl: `# Render custom QR + preset/karakter/caption (PNG)
curl -X POST "${origin}/api/v1/qr/render" \\
  -H "Content-Type: application/json" \\
  -d '{"data":"https://example.com/","format":"png"${presetLine},"style":"${testStyle}","ink":"${design.ink}","paper":"${design.paper}","hand_text":"SCAN ME!","size":720}' \\
  --output qr-custom.png

# Render QRIS dinamis Rp 25.000 dengan preset "kawaii" via GET
curl "${origin}/api/v1/qris/render?raw=000201010211...&amount=25000&format=png&preset=kawaii&hand_text=BAYAR%20DI%20SINI!" \\
  --output qris-25k.png`,
    js: `// Render QR atau QRIS langsung jadi Blob PNG / SVG
const res = await fetch("${origin}/api/v1/qr/render", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    data: "${testData.replace(/"/g, '\\"')}",
    format: "png", // "png" | "svg" | "json"
    ${testPreset !== "none" ? `preset: "${testPreset}", // ` : `// preset: "kawaii" | "romantic" | "midnight" | "nusantara",
    `}style: "${testStyle}", // "doodle" | "marker" | "icons" | "emote" | "dots" | "classic"
    ink: "${design.ink}",
    paper: "${design.paper}",
    character_id: "${testCharacter}",
    char_size: ${design.charSize},
    frame_style: "${design.frameStyle ?? "none"}",
    frame_text: "${(design.frameText ?? "SCAN ME").replace(/"/g, '\\"')}",
    eye_outer: "${design.eyeOuter ?? "rounded"}",
    eye_inner: "${design.eyeInner ?? "rounded"}",
    ${design.ink2 ? `ink2: "${design.ink2}",\n    ` : ""}hand_text: "${testCaption.replace(/"/g, '\\"')}",
    hand_font: "${design.handFont.toLowerCase()}",
    doodles: true,
    doodle_density: "${design.doodleDensity}",
    size: 720,
  }),
});
const blob = await res.blob();
const imgUrl = URL.createObjectURL(blob);`,
    python: `import requests

res = requests.post(
    "${origin}/api/v1/qris/render",
    json={
        "raw": "000201010211...",
        "amount": 25000,
        "format": "png",
        "style": "${testStyle}",
        "ink": "${design.ink}",
        "paper": "${design.paper}",
        "character_id": "${testCharacter}",
        "hand_text": "BAYAR DI SINI!",
        "size": 720,
    },
)
with open("qris-custom.png", "wb") as f:
    f.write(res.content)`,
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippets[tab]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleLiveTest = async () => {
    setTesting(true);
    setErrorMsg(null);
    try {
      const trimmed = testData.trim() || "https://example.com/";
      const isQris = trimmed.startsWith("000201");
      const endpoint = isQris ? "/api/v1/qris/render" : "/api/v1/qr/render";
      const commonFields = {
        format: "svg",
        ...(testPreset !== "none"
          ? { preset: testPreset }
          : {
              ink: design.ink,
              ink2: design.ink2 || undefined,
              paper: design.paper,
              frame_style: design.frameStyle ?? "none",
              frame_text: design.frameText || undefined,
              eye_outer: design.eyeOuter ?? "rounded",
              eye_inner: design.eyeInner ?? "rounded",
              doodles: design.doodlesOn,
              char_size: design.charSize,
              char_x: design.charX,
              char_y: design.charY,
              hand_font: design.handFont.toLowerCase(),
              doodle_density: design.doodleDensity,
            }),
        style: testStyle,
        character_id: testCharacter,
        seed: design.doodleSeed,
        hand_text: testCaption.trim() || undefined,
        size: 320,
      };
      const body = isQris ? { raw: trimmed, ...commonFields } : { data: trimmed, ...commonFields };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Request failed" }));
        throw new Error(err.error || `HTTP ${res.status}`);
      }
      const svg = await res.text();
      setPreviewSvg(svg);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Failed to call Render API");
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="qd-modal-backdrop" onClick={onClose}>
      <div
        className="qd-modal"
        style={{ maxWidth: 700, display: "flex", flexDirection: "column", gap: 15 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Code2 size={22} />
            <h2>{lang === "en" ? "Render API" : "API Render QR & QRIS"}</h2>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <a
              href="/api/openapi.json"
              target="_blank"
              rel="noreferrer"
              className="qd-pill-soft"
              style={{ textDecoration: "none" }}
            >
              OpenAPI <ExternalLink size={12} />
            </a>
            <button
              type="button"
              className="qd-clear-btn"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <p style={{ margin: 0, fontSize: 13.5, color: "var(--faint)", lineHeight: 1.5 }}>
          {lang === "en"
            ? "REST API with SVG/PNG/JSON output, dynamic QRIS conversion, vector captions (hand_text), Cache-Control, 60 req/min IP rate limit, and optional QRMAKER_API_KEY."
            : "REST API dengan output SVG/PNG/JSON, konversi QRIS dinamis, teks caption vektor (hand_text), Cache-Control, rate limit 60 req/menit per IP, dan opsional QRMAKER_API_KEY."}
        </p>

        {/* Endpoints summary */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))",
            gap: 8,
          }}
        >
          {[
            { method: "POST / GET", path: "/api/v1/qr/render", desc: lang === "en" ? "Render custom QR" : "Render QR custom" },
            { method: "POST / GET", path: "/api/v1/qris/render", desc: lang === "en" ? "Dynamic QRIS + style" : "QRIS dinamis + style" },
            { method: "GET", path: "/api/v1/styles", desc: lang === "en" ? "List style presets" : "Daftar preset gaya QR" },
          ].map((ep) => (
            <div
              key={ep.path}
              style={{
                border: "1.5px solid var(--border)",
                borderRadius: 12,
                padding: "9px 11px",
                background: "var(--sub-bg)",
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--focus)" }}>{ep.method}</div>
              <div className="font-mono" style={{ fontSize: 12, fontWeight: 600, marginTop: 2 }}>
                {ep.path}
              </div>
              <div style={{ fontSize: 11.5, color: "var(--faint)", marginTop: 2 }}>{ep.desc}</div>
            </div>
          ))}
        </div>

        {/* Interactive Playground */}
        <div
          style={{
            border: "1.5px solid var(--border)",
            borderRadius: 14,
            padding: 12,
            background: "var(--sub-bg)",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div style={{ fontSize: 12.5, fontWeight: 700 }}>
            {lang === "en" ? "Interactive API Tester" : "Tes API Interaktif"}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 }}>
            <input
              className="qd-input"
              style={{
                border: "1.5px solid var(--border)",
                borderRadius: 9,
                padding: "6px 10px",
                background: "var(--card-bg)",
                fontSize: 13,
              }}
              value={testData}
              onChange={(e) => setTestData(e.target.value)}
              placeholder="URL / QRIS payload"
            />
            <input
              className="qd-input"
              style={{
                border: "1.5px solid var(--border)",
                borderRadius: 9,
                padding: "6px 10px",
                background: "var(--card-bg)",
                fontSize: 13,
              }}
              value={testCaption}
              onChange={(e) => setTestCaption(e.target.value)}
              placeholder="hand_text (opsional)"
            />
            <select
              value={testStyle}
              onChange={(e) => setTestStyle(e.target.value)}
              style={{
                border: "1.5px solid var(--border)",
                borderRadius: 9,
                padding: "6px 10px",
                background: "var(--card-bg)",
                color: "var(--ink)",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              <option value="doodle">doodle</option>
              <option value="marker">marker</option>
              <option value="icons">icons</option>
              <option value="emote">emote</option>
              <option value="dots">dots</option>
              <option value="classic">classic</option>
            </select>
            <select
              value={testCharacter}
              onChange={(e) => setTestCharacter(e.target.value)}
              style={{
                border: "1.5px solid var(--border)",
                borderRadius: 9,
                padding: "6px 10px",
                background: "var(--card-bg)",
                color: "var(--ink)",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              <option value="none">Tanpa Karakter</option>
              {CHARACTERS.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.name} ({ch.theme})
                </option>
              ))}
            </select>
            <select
              value={testPreset}
              onChange={(e) => {
                const val = e.target.value;
                setTestPreset(val);
                const found = STYLE_PRESETS.find((p) => p.id === val);
                if (found) {
                  const mappedStyle = found.apply.moduleStyle
                    ? styleMap[found.apply.moduleStyle] ?? "doodle"
                    : found.id === "minimal"
                      ? "classic"
                      : "doodle";
                  setTestStyle(mappedStyle);
                  setTestCharacter(found.charId ?? "none");
                }
              }}
              style={{
                border: "1.5px solid var(--border)",
                borderRadius: 9,
                padding: "6px 10px",
                background: "var(--card-bg)",
                color: "var(--ink)",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              <option value="none">Preset Gaya: Custom</option>
              {STYLE_PRESETS.slice(0, 14).map((p) => (
                <option key={p.id} value={p.id}>
                  Preset: {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Code examples */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
            <div className="qd-seg">
              {(
                [
                  ["curl", "cURL"],
                  ["js", "JavaScript"],
                  ["python", "Python"],
                ] as [SnippetTab, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  data-selected={tab === id ? "true" : "false"}
                  onClick={() => setTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button
                type="button"
                className="qd-pill"
                style={{ padding: "5px 11px", fontSize: 12.5 }}
                onClick={handleCopy}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? (lang === "en" ? "Copied" : "Tersalin") : (lang === "en" ? "Copy" : "Salin")}
              </button>
              <button
                type="button"
                className="qd-shuffle"
                style={{ padding: "5px 12px", fontSize: 12.5 }}
                onClick={handleLiveTest}
                disabled={testing}
              >
                <Play size={13} />
                {testing ? "..." : (lang === "en" ? "Test API" : "Tes API")}
              </button>
            </div>
          </div>

          <pre
            className="font-mono"
            style={{
              margin: 0,
              padding: "12px 14px",
              borderRadius: 12,
              border: "1.5px solid var(--ink)",
              background: "#16141c",
              color: "#f2effa",
              fontSize: 12,
              lineHeight: 1.5,
              overflowX: "auto",
              whiteSpace: "pre",
            }}
          >
            {snippets[tab]}
          </pre>
        </div>

        {errorMsg && (
          <div style={{ color: "#c92a2a", fontSize: 13, fontWeight: 600 }}>{errorMsg}</div>
        )}

        {previewSvg && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: 12,
              borderRadius: 14,
              border: "1.5px solid var(--ink)",
              background: "var(--sub-bg)",
              flexWrap: "wrap",
            }}
          >
            <div
              className="qd-api-preview"
              style={{
                width: 140,
                borderRadius: 12,
                overflow: "hidden",
                border: "1.5px solid var(--ink)",
                background: "#fff",
                flexShrink: 0,
              }}
              dangerouslySetInnerHTML={{ __html: previewSvg }}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>
                {lang === "en" ? "Server SVG Response (200 OK)" : "Respon SVG dari Server (200 OK)"}
              </span>
              <span style={{ fontSize: 12, color: "var(--faint)" }}>
                {lang === "en"
                  ? `Style: ${testStyle} · Format: image/svg+xml`
                  : `Gaya: ${testStyle} · Format: image/svg+xml`}
              </span>
              <a
                href={(() => {
                  const trimmed = testData.trim() || "https://example.com/";
                  const isQris = trimmed.startsWith("000201");
                  const base = isQris ? "/api/v1/qris/render" : "/api/v1/qr/render";
                  const params = new URLSearchParams();
                  params.set(isQris ? "raw" : "data", trimmed);
                  params.set("format", "png");
                  if (testPreset !== "none") {
                    params.set("preset", testPreset);
                    params.set("style", testStyle);
                    params.set("character_id", testCharacter);
                    if (design.frameStyle && design.frameStyle !== "none") {
                      params.set("frame_style", design.frameStyle);
                      if (design.frameText) params.set("frame_text", design.frameText);
                    }
                    if (design.eyeOuter && design.eyeOuter !== "rounded") params.set("eye_outer", design.eyeOuter);
                    if (design.eyeInner && design.eyeInner !== "rounded") params.set("eye_inner", design.eyeInner);
                    if (design.ink2) params.set("ink2", design.ink2);
                  } else {
                    params.set("style", testStyle);
                    params.set("ink", design.ink);
                    if (design.ink2) params.set("ink2", design.ink2);
                    params.set("paper", design.paper);
                    if (design.frameStyle && design.frameStyle !== "none") {
                      params.set("frame_style", design.frameStyle);
                      if (design.frameText) params.set("frame_text", design.frameText);
                    }
                    if (design.eyeOuter && design.eyeOuter !== "rounded") params.set("eye_outer", design.eyeOuter);
                    if (design.eyeInner && design.eyeInner !== "rounded") params.set("eye_inner", design.eyeInner);
                    if (testCharacter !== "none") params.set("character_id", testCharacter);
                    params.set("char_size", String(design.charSize));
                    params.set("hand_font", design.handFont.toLowerCase());
                    params.set("doodle_density", design.doodleDensity);
                  }
                  if (testCaption.trim()) params.set("hand_text", testCaption.trim());
                  return `${base}?${params.toString()}`;
                })()}
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: 12.5, fontWeight: 700, color: "var(--focus)", marginTop: 4 }}
              >
                {lang === "en" ? "Open direct PNG URL →" : "Buka URL PNG langsung →"}
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
