import type { CSSProperties } from "react";

/**
 * Labelled progress bar. Width is passed as a CSS custom property so the
 * stylesheet owns presentation and no inline width rule is needed.
 */
export function ProgressBar({ value, max, label, detail }: { value: number; max: number | null; label: string; detail?: string }) {
  const safeMax = max && max > 0 ? max : null;
  const percent = safeMax ? Math.min(100, Math.round((value / safeMax) * 100)) : 0;
  const text = detail ?? (safeMax ? `${value} / ${safeMax}` : `${value}`);
  return (
    <div className={`progress${safeMax && value >= safeMax ? " is-full" : ""}`}>
      <div className="progress-label"><span>{label}</span><span>{text}</span></div>
      {safeMax && (
        <div className="progress-track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={safeMax} aria-valuenow={Math.min(value, safeMax)}>
          <span className="progress-fill" style={{ "--value": `${percent}%` } as CSSProperties} />
        </div>
      )}
    </div>
  );
}
