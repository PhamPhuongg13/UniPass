"use client";

import { useEffect } from "react";
import Link from "@/components/ui/AppLink";
import { RotateCw } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageShell
      eyebrow="SOMETHING WENT WRONG"
      title={<>We couldn&apos;t load this page<span className="headline-period">.</span></>}
      lede="UniPass reads live data from Avalanche Fuji, and the network or database may be slow right now. Try again in a moment."
      actions={<>
        <button className="button button-dark" type="button" onClick={reset}><RotateCw size={18} aria-hidden="true" /> Try again</button>
        <Link className="button button-light" href="/">Go to home</Link>
      </>}
    >
      {error.digest && <p className="seed-note">Error reference: {error.digest}</p>}
    </PageShell>
  );
}
