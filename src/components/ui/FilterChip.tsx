"use client";

import { usePathname } from "next/navigation";
import Link from "@/components/ui/AppLink";
import { usePendingNavigation } from "@/components/navigation/pending-context";

/**
 * A filter link that turns active as soon as it is clicked. While a filter navigation on this page
 * is pending, the chip compares its own query value with the clicked URL instead of the server's.
 */
export function FilterChip({ href, param, value, active, children }: { href: string; param: string; value: string; active: boolean; children: React.ReactNode }) {
  const { target } = usePendingNavigation();
  const pathname = usePathname();
  const pending = target !== null && target.pathname === pathname;
  const current = pending ? (target.searchParams.get(param) ?? "") === value : active;
  return <Link className="chip" href={href} aria-current={current ? "page" : undefined}>{children}</Link>;
}
