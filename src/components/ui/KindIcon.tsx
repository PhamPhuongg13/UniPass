import { Gift, GraduationCap, ShieldCheck, Sparkles, Tag, Ticket, Vote } from "lucide-react";

const kinds = {
  event: { Icon: Ticket, label: "Event" },
  poll: { Icon: Vote, label: "Poll" },
  giveaway: { Icon: Gift, label: "Giveaway" },
  scholarship: { Icon: GraduationCap, label: "Scholarship" },
  discount: { Icon: Tag, label: "Discount" },
  ecosystem: { Icon: Sparkles, label: "Ecosystem" },
  zk: { Icon: ShieldCheck, label: "ZK proof" },
} as const;

export type Kind = keyof typeof kinds;

/** Accepts Prisma enums ("GIVEAWAY") and display strings ("Event") alike. */
export function toKind(value: string): Kind {
  const key = value.toLowerCase();
  return key in kinds ? (key as Kind) : "ecosystem";
}

export function kindLabel(value: string) {
  return kinds[toKind(value)].label;
}

export function KindIcon({ kind, size = "md" }: { kind: string; size?: "sm" | "md" }) {
  const k = toKind(kind);
  const { Icon } = kinds[k];
  return (
    <span className={`kind-icon kind-${k}${size === "sm" ? " is-sm" : ""}`} aria-hidden="true">
      <Icon size={size === "sm" ? 16 : 20} strokeWidth={2.25} />
    </span>
  );
}
