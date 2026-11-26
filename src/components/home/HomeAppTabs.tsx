"use client";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type HomeAppPanel = { id: string; label: string; content: ReactNode };

const HASH_PREFIX = "#app-";

/**
 * Live demo switcher on the home page (WAI-ARIA tabs pattern).
 * Panels are rendered on the server and passed in; inactive ones stay mounted but `hidden`,
 * so wallet widgets keep their state when the visitor flips between tabs.
 * `#app-<id>` deep links (and use-case card links) select and scroll to a tab.
 */
export function HomeAppTabs({ panels, label }: { panels: HomeAppPanel[]; label: string }) {
  const [active, setActive] = useState(panels[0]?.id ?? "");
  // Bumped when a hash asks for a panel; the effect below scrolls once that panel is unhidden.
  const [scrollRequest, setScrollRequest] = useState(0);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const showFromHash = useCallback(() => {
    const id = window.location.hash.startsWith(HASH_PREFIX) ? window.location.hash.slice(HASH_PREFIX.length) : "";
    if (!panels.some(panel => panel.id === id)) return;
    setActive(id);
    setScrollRequest(n => n + 1);
  }, [panels]);

  useEffect(() => {
    showFromHash();
    window.addEventListener("hashchange", showFromHash);
    return () => window.removeEventListener("hashchange", showFromHash);
  }, [showFromHash]);

  useEffect(() => {
    if (scrollRequest) document.getElementById(`app-${active}`)?.scrollIntoView({ block: "start" });
    // Only a new request should scroll; switching tabs by click must not move the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollRequest]);

  function select(id: string, focus = false) {
    setActive(id);
    // replaceState keeps the URL shareable without firing hashchange (which would scroll).
    window.history.replaceState(null, "", `${HASH_PREFIX}${id}`);
    if (focus) tabRefs.current[id]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const index = panels.findIndex(panel => panel.id === active);
    const last = panels.length - 1;
    const next =
      event.key === "ArrowRight" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : -1;
    if (next < 0) return;
    event.preventDefault();
    select(panels[next].id, true);
  }

  return (
    <div className="demo-tabs">
      <div className="tabs" role="tablist" aria-label={label}>
        {panels.map(panel => {
          const selected = panel.id === active;
          return (
            <button
              key={panel.id}
              ref={node => { tabRefs.current[panel.id] = node; }}
              id={`tab-${panel.id}`}
              className="tab"
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`app-${panel.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(panel.id)}
              onKeyDown={onKeyDown}
            >
              {panel.label}
            </button>
          );
        })}
      </div>
      {panels.map(panel => (
        <div
          key={panel.id}
          id={`app-${panel.id}`}
          className="demo-panel"
          role="tabpanel"
          aria-labelledby={`tab-${panel.id}`}
          tabIndex={0}
          hidden={panel.id !== active}
        >
          {panel.content}
        </div>
      ))}
    </div>
  );
}
