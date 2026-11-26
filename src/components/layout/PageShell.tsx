import type { ReactNode } from "react";
import Link from "@/components/ui/AppLink";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "./SiteFooter";

type Back = { href: string; label: string };

/**
 * Standard page frame: header, a single <main id="main"> (skip-link target), optional
 * page heading block, and the shared footer. Pages that need a bespoke hero can omit
 * `title` and render their own heading inside `children`.
 */
export function PageShell({
  eyebrow,
  title,
  lede,
  actions,
  meta,
  back,
  wide = false,
  className = "",
  children,
}: {
  eyebrow?: ReactNode;
  title?: ReactNode;
  lede?: ReactNode;
  actions?: ReactNode;
  meta?: ReactNode;
  back?: Back;
  wide?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className={`page page-arrive ${className}`.trim()}>
        {back && <Link className="page-back" href={back.href}><ArrowLeft size={16} aria-hidden="true" /> {back.label}</Link>}
        {title && (
          <header className={`page-head${wide ? " is-wide" : ""}`}>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h1>{title}</h1>
            {meta && <div className="page-meta">{meta}</div>}
            {lede && <p className="page-lede">{lede}</p>}
            {actions && <div className="page-actions">{actions}</div>}
          </header>
        )}
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
