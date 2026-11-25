import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { DiscountRedeem } from "@/components/ProgramManage";
import { EmptyState } from "@/components/ui/EmptyState";
import { db } from "@/lib/db";
import { getSessionWallet } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const wallet = await getSessionWallet().catch(() => null);
  const program = await db.program.findUnique({ where: { slug } }).catch(() => null);
  if (!program || program.kind !== "DISCOUNT") notFound();
  const isMerchant = wallet?.toLowerCase() === program.createdByWallet.toLowerCase();

  return (
    <PageShell back={{ href: `/discounts/${slug}`, label: "Back to discount" }} eyebrow="MERCHANT CHECKOUT" title={program.title}>
      {isMerchant ? <DiscountRedeem id={program.id} /> : (
        <EmptyState icon={Lock} title="Merchant access required" primary={{ href: `/discounts/${slug}`, label: "View the discount" }}>
          Sign in with the wallet that created this discount to redeem student codes.
        </EmptyState>
      )}
    </PageShell>
  );
}
