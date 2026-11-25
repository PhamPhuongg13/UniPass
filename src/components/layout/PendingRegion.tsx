"use client";

import { usePathname } from "next/navigation";
import { usePendingNavigation } from "@/components/navigation/pending-context";

/**
 * Swaps its content for a skeleton while a same-page navigation (a filter or sort link) is pending.
 * Content stays mounted but hidden, so cancelling the navigation restores it without a re-render.
 */
export function PendingRegion({ label, children }: { label: string; children: React.ReactNode }) {
  const { target } = usePendingNavigation();
  const pathname = usePathname();
  const pending = target !== null && target.pathname === pathname;
  return (
    <div className="pending-region" aria-busy={pending || undefined}>
      {pending && (
        <div className="event-grid" aria-hidden="true">
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
        </div>
      )}
      {pending && <span className="sr-only" role="status">{label}</span>}
      <div className="pending-region-content" hidden={pending}>{children}</div>
    </div>
  );
}
