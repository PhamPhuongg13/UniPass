import { Link2Off } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { ConnectApproval } from "@/components/ConnectApproval";
import { EmptyState } from "@/components/ui/EmptyState";
import { db } from "@/lib/db";
import { allowedRedirect } from "@/lib/programs/redirect.mjs";
import { getAppOrigin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ program?: string; redirect_uri?: string; state?: string }> }) {
  const query = await searchParams;
  const program = query.program ? await db.program.findFirst({ where: { OR: [{ id: query.program }, { slug: query.program }], kind: "ECOSYSTEM" } }).catch(() => null) : null;
  const extra = program?.extra as { partnerName?: string; redirectAllowList?: string[] } | undefined;
  const redirect = program && query.redirect_uri ? allowedRedirect(query.redirect_uri, extra?.redirectAllowList ?? [], getAppOrigin()) : null;

  return (
    <PageShell eyebrow="SIGN IN WITH UNIPASS" title={<>Connect your passport<span className="headline-period">.</span></>}>
      {program && redirect ? (
        <ConnectApproval programId={program.id} partner={extra?.partnerName || program.sponsor} redirectUri={redirect.toString()} state={query.state || ""} />
      ) : (
        <EmptyState icon={Link2Off} title="This connection link is invalid" primary={{ href: "/", label: "Go to UniPass" }} secondary={{ href: "/developers#signin", label: "Partner guide" }}>
          The partner app sent an unknown program or a callback that is not on its allow-list. Ask the partner for a new link.
        </EmptyState>
      )}
    </PageShell>
  );
}
