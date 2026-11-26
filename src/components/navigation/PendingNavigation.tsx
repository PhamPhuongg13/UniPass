"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { skeletonFor } from "@/lib/route-skeleton";
import { PendingNavigationContext } from "./pending-context";

/** Search params live behind Suspense so static pages do not bail out of prerendering. */
function SearchWatcher({ onChange }: { onChange: (search: string) => void }) {
  const search = useSearchParams().toString();
  useEffect(() => onChange(search), [search, onChange]);
  return null;
}

/**
 * Optimistic navigation: the moment a link is clicked, the old page is hidden and a skeleton for
 * the destination is shown, instead of freezing on the old page while the server renders.
 * Links that only change the query (filters) keep the page and let PendingRegion show a skeleton.
 */
export function PendingNavigationProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [search, setSearch] = useState<string | null>(null);
  const [target, setTarget] = useState<URL | null>(null);

  // The router committed a new URL (or the user went back): the real page or loading.tsx takes over.
  const location = `${pathname}?${search ?? ""}`;
  const [lastLocation, setLastLocation] = useState(location);
  if (location !== lastLocation) {
    setLastLocation(location);
    setTarget(null);
  }

  const begin = useCallback((href: string) => {
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return;
    // Same page, or only the #hash differs: nothing to wait for.
    if (url.pathname === window.location.pathname && url.search === window.location.search) return;
    if (url.pathname !== window.location.pathname) window.scrollTo({ top: 0, behavior: "instant" });
    setTarget(url);
  }, []);

  const settle = useCallback((href: string) => {
    setTarget(current => (current && current.href === new URL(href, window.location.href).href ? null : current));
  }, []);

  const value = useMemo(() => ({ target, begin, settle }), [target, begin, settle]);
  const leaving = target !== null && target.pathname !== pathname;

  return (
    <PendingNavigationContext.Provider value={value}>
      <div className="route-view" data-leaving={leaving ? "" : undefined}>{children}</div>
      {leaving && <PageSkeleton variant={skeletonFor(target.pathname)} header={false} />}
      <Suspense fallback={null}><SearchWatcher onChange={setSearch} /></Suspense>
    </PendingNavigationContext.Provider>
  );
}
