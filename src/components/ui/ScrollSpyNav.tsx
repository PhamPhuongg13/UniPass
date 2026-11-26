"use client";
import { useEffect, useState } from "react";

type Item = { id: string; label: string };

/**
 * In-page navigation that marks the section currently in view with aria-current="true".
 * Used for the organizer manage tabs and the developer docs table of contents.
 */
export function ScrollSpyNav({
  items,
  label,
  className,
  linkClassName,
  title,
}: {
  items: Item[];
  label: string;
  className: string;
  linkClassName?: string;
  title?: string;
}) {
  const [current, setCurrent] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const sections = items.map(item => document.getElementById(item.id)).filter((el): el is HTMLElement => Boolean(el));
    if (!sections.length) return;
    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.set(entry.target.id, entry.boundingClientRect.top);
        else visible.delete(entry.target.id);
      }
      // The topmost section intersecting the band below the sticky header wins.
      const top = [...visible.entries()].sort((a, b) => a[1] - b[1])[0];
      if (top) setCurrent(top[0]);
    }, { rootMargin: "-120px 0px -55% 0px" });
    sections.forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav className={className} aria-label={label}>
      {title && <p className="docs-toc-title">{title}</p>}
      {items.map(item => (
        <a key={item.id} className={linkClassName} href={`#${item.id}`} aria-current={current === item.id ? "true" : undefined} onClick={() => setCurrent(item.id)}>
          {item.label}
        </a>
      ))}
    </nav>
  );
}
