"use client";

import NextLink, { useLinkStatus } from "next/link";
import { useEffect, useRef, type ComponentProps } from "react";
import { usePendingNavigation } from "@/components/navigation/pending-context";

type LinkProps = ComponentProps<typeof NextLink>;

/** Clears the optimistic skeleton once this link's navigation transition finishes, even if the URL ends up unchanged (e.g. a redirect back). */
function SettleOnIdle({ href }: { href: string }) {
  const { pending } = useLinkStatus();
  const { settle } = usePendingNavigation();
  const wasPending = useRef(false);
  useEffect(() => {
    if (wasPending.current && !pending) settle(href);
    wasPending.current = pending;
  }, [pending, href, settle]);
  return null;
}

/** next/link plus optimistic navigation: the destination skeleton shows on click, not after the server responds. */
export default function Link({ onNavigate, children, ...props }: LinkProps) {
  const { begin } = usePendingNavigation();
  const href = typeof props.href === "string" ? props.href : null;
  return (
    <NextLink
      {...props}
      onNavigate={event => {
        onNavigate?.(event);
        if (href) begin(href);
      }}
    >
      {children}
      {href && <SettleOnIdle href={href} />}
    </NextLink>
  );
}
