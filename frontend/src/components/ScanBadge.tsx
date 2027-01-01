import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { ScanCheckSummary } from "../engine/scanCheck";
import { STRINGS, type Lang } from "../i18n/strings";

interface ScanBadgeProps {
  scan: ScanCheckSummary | null;
  checking: boolean;
  lang: Lang;
  onClick: () => void;
}

export function ScanBadge({ scan, checking, lang, onClick }: ScanBadgeProps) {
  const t = STRINGS[lang];
  if (checking || !scan) {
    return (
      <button
        type="button"
        className="qd-scan-badge"
        data-status="warn"
        onClick={onClick}
      >
        {t.scanChecking}
      </button>
    );
  }

  return (
    <button
      type="button"
      className="qd-scan-badge"
      data-status={scan.allPassed ? "pass" : "warn"}
      onClick={onClick}
    >
      {scan.allPassed ? (
        <CheckCircle2 size={15} color="var(--qris-ink)" />
      ) : (
        <AlertTriangle size={15} color="#b45309" />
      )}
      {scan.allPassed
        ? t.scanPass(scan.passedCount, scan.total)
        : t.scanWarn(scan.passedCount, scan.total)}
    </button>
  );
}
