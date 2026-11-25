import type { ReactNode } from "react";
import Link from "@/components/ui/AppLink";
import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";

type Action = { href: string; label: string };

export function EmptyState({
  title,
  children,
  icon: Icon = Inbox,
  primary,
  secondary,
  headingLevel = 2,
}: {
  title: string;
  children?: ReactNode;
  icon?: LucideIcon;
  primary?: Action;
  secondary?: Action;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <div className="empty-state">
      <span className="empty-state-icon" aria-hidden="true"><Icon size={24} /></span>
      <Heading>{title}</Heading>
      {children && <p>{children}</p>}
      {(primary || secondary) && (
        <div className="actions">
          {primary && <Link className="button button-dark button-sm" href={primary.href}>{primary.label}</Link>}
          {secondary && <Link className="button button-light button-sm" href={secondary.href}>{secondary.label}</Link>}
        </div>
      )}
    </div>
  );
}
