import Link from "@/components/ui/AppLink";
import { ArrowRight } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";

export default function NotFound() {
  return (
    <PageShell
      eyebrow="404 · PAGE NOT FOUND"
      title={<>This page isn&apos;t here<span className="headline-period">.</span></>}
      lede="The link may be old, or the event or program was removed. Try browsing what is open now."
      actions={<>
        <Link className="button button-dark" href="/discover">Browse events <ArrowRight size={18} aria-hidden="true" /></Link>
        <Link className="button button-light" href="/">Go to home</Link>
      </>}
    />
  );
}
