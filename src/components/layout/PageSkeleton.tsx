import { SiteHeader } from "@/components/SiteHeader";

/**
 * Placeholder shown while a server page waits on the database or Fuji RPC.
 * `header={false}` is the optimistic-navigation variant: the page being left keeps its real header.
 */
export function PageSkeleton({ variant = "grid", header = true }: { variant?: "grid" | "split"; header?: boolean }) {
  return (
    <>
      {header && <SiteHeader />}
      <main id={header ? "main" : undefined} tabIndex={-1} className="page" aria-busy="true">
        <div className="skeleton skeleton-line skeleton-eyebrow" />
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-line skeleton-lede" />
        {variant === "grid" ? (
          <div className="card-grid skeleton-body">
            <div className="skeleton skeleton-card" />
            <div className="skeleton skeleton-card" />
            <div className="skeleton skeleton-card" />
          </div>
        ) : (
          <div className="split skeleton-body">
            <div className="skeleton skeleton-card is-tall" />
            <div className="skeleton skeleton-card" />
          </div>
        )}
        <span className="sr-only" role="status">Loading…</span>
      </main>
    </>
  );
}
