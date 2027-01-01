import { useEffect, useRef } from "react";
import { renderArtQrToCanvas, type ArtBuildResult } from "../../engine/artQr";
import type { DesignState } from "../../state/design";
import { ModalShell } from "./ModalShell";

interface EnlargeModalProps {
  build: ArtBuildResult;
  design: DesignState;
  onClose: () => void;
}

export function EnlargeModal({ build, design, onClose }: EnlargeModalProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (ref.current) {
      renderArtQrToCanvas(ref.current, build, design, 1000, "qr");
    }
  }, [build, design]);

  return (
    <ModalShell title="QR code" maxWidth={540} onClose={onClose}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <canvas
          ref={ref}
          style={{
            width: "100%",
            maxWidth: 460,
            aspectRatio: "1/1",
            borderRadius: 14,
            border: "2px solid var(--ink)",
            display: "block",
          }}
        />
      </div>
    </ModalShell>
  );
}
