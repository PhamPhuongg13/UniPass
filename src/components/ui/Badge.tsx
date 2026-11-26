import type { ReactNode } from "react";

type Tone = "open" | "closed" | "student" | "schools" | "everyone" | "lime" | "pink" | "warning" | "success";

export function Badge({ tone, children }: { tone?: Tone; children: ReactNode }) {
  return <span className={tone ? `badge badge-${tone}` : "badge"}>{children}</span>;
}

/** Badge tone for an eligibility rule (OPEN / STUDENT / SCHOOLS). */
export function eligibilityTone(eligibility: string): Tone {
  if (eligibility === "OPEN") return "everyone";
  if (eligibility === "STUDENT") return "student";
  return "schools";
}

export function OpenBadge({ open }: { open: boolean }) {
  return <Badge tone={open ? "open" : "closed"}>{open ? "Open" : "Closed"}</Badge>;
}
