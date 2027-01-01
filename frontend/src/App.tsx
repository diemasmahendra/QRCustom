import { useEffect, useRef, useState } from "react";
import { Shield } from "lucide-react";
import {
  buildArtQr,
  renderArtQrToCanvas,
  type ArtBuildResult,
} from "./engine/artQr";
import { decodeQrImageDetailed } from "./engine/importQr";
import {
  autoHandText,
  DEFAULT_DESIGN,
  isQrisPayload,
  loadDraft,
  loadFavorites,
  saveDraft,
  saveFavorites,
  type DesignState,
  type SavedDesign,
} from "./state/design";
import type { QrisInfo } from "./types";
import { parseQris } from "./utils/wasmBridge";
import { Header, type ThemeMode } from "./components/Header";
import { STRINGS, type Lang } from "./i18n/strings";
import { Mascot } from "./components/Mascot";
import { ControlsPanel } from "./components/ControlsPanel";
import { PreviewPanel } from "./components/PreviewPanel";
import { StylesModal } from "./components/modals/StylesModal";
import { CharacterModal } from "./components/modals/CharacterModal";
import { ColorPickerModal } from "./components/modals/ColorPickerModal";
import { ExportModal } from "./components/modals/ExportModal";
import { ScanChecksModal } from "./components/modals/ScanChecksModal";
import { HelpModal } from "./components/modals/HelpModal";
import { DesignsModal } from "./components/modals/DesignsModal";
import { EnlargeModal } from "./components/modals/EnlargeModal";
import { QrisModal } from "./components/modals/QrisModal";
import { CoffeeModal } from "./components/modals/CoffeeModal";
import { ApiDocsModal } from "./components/modals/ApiDocsModal";

type ActiveModal =
  | null
  | { kind: "styles" }
  | { kind: "characters" }
  | { kind: "color"; target: "ink" | "paper" }
  | { kind: "export" }
  | { kind: "scan" }
  | { kind: "help" }
  | { kind: "designs" }
  | { kind: "enlarge" }
  | { kind: "coffee" }
  | { kind: "api" }
  | { kind: "qris"; currentText?: string };

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(
    () => (localStorage.getItem("qrdoodle_theme") as ThemeMode) || "light"
  );
  const [lang, setLang] = useState<Lang>(
    () => (localStorage.getItem("qrdoodle_lang") as Lang) || "id"
  );
  const t = STRINGS[lang];

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("qrdoodle_theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("qrdoodle_lang", lang);
  }, [lang]);

  const [design, setDesign] = useState<DesignState>(() => loadDraft());
  const [history, setHistory] = useState<DesignState[]>([]);
  const [future, setFuture] = useState<DesignState[]>([]);
  const [favorites, setFavorites] = useState<SavedDesign[]>(() => loadFavorites());
  const [build, setBuild] = useState<ArtBuildResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [qrisInfo, setQrisInfo] = useState<QrisInfo | null>(null);
  const [modal, setModal] = useState<ActiveModal>(null);
  const [toast, setToast] = useState<string | null>(null);

  const lastHistoryPushRef = useRef<number>(0);
  const buildIdRef = useRef(0);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  useEffect(() => {
    saveDraft(design);
  }, [design]);

  useEffect(() => {
    if (!isQrisPayload(design.text)) {
      setQrisInfo(null);
      return;
    }
    let cancelled = false;
    parseQris(design.text)
      .then((info) => {
        if (!cancelled) setQrisInfo(info);
      })
      .catch(() => {
        if (!cancelled) setQrisInfo(null);
      });
    return () => {
      cancelled = true;
    };
  }, [design.text]);

  useEffect(() => {
    const myId = ++buildIdRef.current;
    setChecking(true);
    const timer = setTimeout(async () => {
      try {
        const res = await buildArtQr(design);
        if (buildIdRef.current === myId) {
          setBuild(res);
          setChecking(false);
        }
      } catch (err) {
        console.error("Failed to build art QR:", err);
        if (buildIdRef.current === myId) {
          setChecking(false);
        }
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [design]);

  const updateDesign = (patch: Partial<DesignState>) => {
    setDesign((prev) => {
      const next = { ...prev, ...patch };
      const now = Date.now();
      const textOnly = Object.keys(patch).length === 1 && "text" in patch;
      if (!textOnly || now - lastHistoryPushRef.current > 600) {
        setHistory((h) => [...h.slice(-49), prev]);
        setFuture([]);
        lastHistoryPushRef.current = now;
      }
      return next;
    });
  };

  const handleUndo = () => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const prev = h[h.length - 1];
      setFuture((f) => [design, ...f.slice(0, 49)]);
      setDesign(prev);
      return h.slice(0, -1);
    });
  };

  const handleRedo = () => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setHistory((h) => [...h.slice(-49), design]);
      setDesign(next);
      return f.slice(1);
    });
  };

  const handleReset = () => {
    setHistory((h) => [...h.slice(-49), design]);
    setFuture([]);
    setDesign(DEFAULT_DESIGN);
  };

  const handleImportQrFile = async (file: File) => {
    try {
      const res = await decodeQrImageDetailed(file);
      const isQris = isQrisPayload(res.text);
      updateDesign({
        text: res.text,
        originalGrid: res.originalGrid,
        androidFix: Boolean(res.originalGrid),
        qrisReadOnly: isQris,
        ...(design.handAuto ? { handText: autoHandText(res.text) } : {}),
      });
      showToast(
        isQris
          ? res.originalGrid
            ? "QRIS diimpor (Grid asli terjaga)!"
            : "QRIS berhasil diimpor!"
          : "QR berhasil diimpor!"
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal membaca QR");
    }
  };

  const handleSaveFavorite = () => {
    if (!build) return;
    const c = document.createElement("canvas");
    renderArtQrToCanvas(c, build, design, 240, "qr");
    const thumbnail = c.toDataURL("image/png");
    const label = qrisInfo
      ? qrisInfo.merchant_name || "QRIS"
      : design.handText.trim() || design.text.slice(0, 18);
    const entry: SavedDesign = {
      id: `${Date.now()}`,
      name: label,
      thumbnail,
      createdAt: Date.now(),
      state: design,
    };
    const next = [entry, ...favorites].slice(0, 24);
    setFavorites(next);
    saveFavorites(next);
    showToast(lang === "en" ? "Saved to My designs!" : "Disimpan ke Desain saya!");
  };

  const handleDeleteFavorite = (id: string) => {
    const next = favorites.filter((f) => f.id !== id);
    setFavorites(next);
    saveFavorites(next);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Header
        theme={theme}
        lang={lang}
        onToggleTheme={() => setTheme((th) => (th === "light" ? "dark" : "light"))}
        onToggleLang={() => setLang((l) => (l === "id" ? "en" : "id"))}
        onOpenDesigns={() => setModal({ kind: "designs" })}
        onOpenHelp={() => setModal({ kind: "help" })}
        onOpenApi={() => setModal({ kind: "api" })}
      />

      <main className="qd-container" style={{ flex: 1, paddingTop: 34, paddingBottom: 24 }}>
        <div
          style={{
            position: "relative",
            height: 18,
          }}
        >
          <Mascot />
        </div>

        <section className="qd-workspace" aria-label="Editor QR Doodle">
          <ControlsPanel
            design={design}
            qrisInfo={qrisInfo}
            build={build}
            lang={lang}
            plainNotice={build?.plainNotice}
            onChange={updateDesign}
            onReset={handleReset}
            onImportQrFile={handleImportQrFile}
            onOpenCharacters={() => setModal({ kind: "characters" })}
            onOpenColorPicker={(target) => setModal({ kind: "color", target })}
            onOpenExport={() => setModal({ kind: "export" })}
            onOpenQris={() => setModal({ kind: "qris" })}
          />

          <PreviewPanel
            design={design}
            build={build}
            checking={checking}
            lang={lang}
            historyCount={history.length}
            canUndo={history.length > 0}
            canRedo={future.length > 0}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onSaveFavorite={handleSaveFavorite}
            onOpenStyles={() => setModal({ kind: "styles" })}
            onOpenScanChecks={() => setModal({ kind: "scan" })}
            onOpenEnlarge={() => setModal({ kind: "enlarge" })}
            onOpenQris={() => setModal({ kind: "coffee" })}
          />
        </section>
      </main>

      <footer
        style={{
          padding: "10px 0 26px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          fontSize: 13,
          color: "var(--faint)",
          fontWeight: 500,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <Shield size={14} />
          {t.footerDraft}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            fontFamily: '"Patrick Hand", "Caveat", cursive',
            fontSize: 18,
            lineHeight: 1.05,
            color: "var(--ink)",
            letterSpacing: "0.01em",
          }}
        >
          <span>made by</span>
          <span>@rebelocean</span>
        </div>
      </footer>

      {/* Modals */}
      {modal?.kind === "styles" && (
        <StylesModal
          lang={lang}
          onClose={() => setModal(null)}
          onSelect={(patch) => updateDesign(patch)}
        />
      )}

      {modal?.kind === "characters" && (
        <CharacterModal
          selectedId={design.characterId}
          lang={lang}
          onSelect={(id) => updateDesign({ characterOn: true, characterId: id, doodleThemeOverride: null })}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.kind === "color" && (
        <ColorPickerModal
          target={modal.target}
          lang={lang}
          initialColor={modal.target === "ink" ? design.ink : design.paper}
          onApply={(hex) =>
            updateDesign(modal.target === "ink" ? { ink: hex } : { paper: hex })
          }
          onClose={() => setModal(null)}
        />
      )}

      {modal?.kind === "export" && build && (
        <ExportModal
          build={build}
          design={design}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.kind === "scan" && (
        <ScanChecksModal build={build} lang={lang} onClose={() => setModal(null)} />
      )}

      {modal?.kind === "help" && <HelpModal lang={lang} onClose={() => setModal(null)} />}

      {modal?.kind === "designs" && (
        <DesignsModal
          items={favorites}
          onOpen={(item) => updateDesign(item.state)}
          onDelete={handleDeleteFavorite}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.kind === "enlarge" && build && (
        <EnlargeModal
          build={build}
          design={design}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.kind === "coffee" && (
        <CoffeeModal
          lang={lang}
          onOpenQrisStudio={() => setModal({ kind: "qris" })}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.kind === "api" && (
        <ApiDocsModal
          lang={lang}
          design={design}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.kind === "qris" && (
        <QrisModal
          initialRaw={modal.currentText ?? design.text}
          onApply={(payload) => {
            updateDesign({
              text: payload,
              originalGrid: null,
              androidFix: false,
              qrisReadOnly: true,
              ...(design.handAuto ? { handText: "bayar di sini!" } : {}),
            });
            showToast(lang === "en" ? "QRIS applied to QR!" : "QRIS diterapkan ke QR!");
          }}
          onClose={() => setModal(null)}
        />
      )}

      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 20,
            left: "50%",
            transform: "translateX(-50%)",
            background: "var(--ink)",
            color: "var(--paper)",
            padding: "9px 16px",
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 600,
            zIndex: 60,
            boxShadow: "0 6px 20px rgba(27,25,32,0.25)",
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
