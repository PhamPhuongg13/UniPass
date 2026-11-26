"use client";

import { createContext, useContext } from "react";

export type PendingNavigation = {
  /** Where the user just clicked, until the router commits that URL. */
  target: URL | null;
  begin: (href: string) => void;
  settle: (href: string) => void;
};

// Kept free of component imports: AppLink and SiteHeader read it, and the provider renders SiteHeader's skeleton.
export const PendingNavigationContext = createContext<PendingNavigation>({ target: null, begin: () => {}, settle: () => {} });

export function usePendingNavigation() {
  return useContext(PendingNavigationContext);
}
