import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { ScholarshipManage } from "@/components/ProgramManage";
import { EmptyState } from "@/components/ui/EmptyState";
import { db } from "@/lib/db";
import { getSessionWallet } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const wallet = await getSessionWallet().catch(() => null);
  const program = await db.program.findUnique({ where: { slug } }).catch(() => null);
  if (!program || program.kind !== "SCHOLARSHIP") notFound();
  const isCreator = wallet?.toLowerCase() === program.createdByWallet.toLowerCase();

  return (
    <PageShell back={{ href: `/scholarships/${slug}`, label: "Back to scholarship" }} eyebrow="SCHOLARSHIP SPONSOR" title={program.title}>
      {isCreator ? <ScholarshipManage id={program.id} /> : (
        <EmptyState icon={Lock} title="Creator access required" primary={{ href: `/scholarships/${slug}`, label: "View the scholarship" }}>
          Sign in with the wallet that created this scholarship to review applicants.
        </EmptyState>
      )}
    </PageShell>
  );
}
