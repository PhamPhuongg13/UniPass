import type { ReactNode } from "react";
import Link from "@/components/ui/AppLink";
import { notFound } from "next/navigation";
import { formatTusdc } from "@/lib/programs/amount.mjs";
import { CalendarClock, ExternalLink, Plus, ShieldCheck, Users, Wallet } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { ProgramActions } from "@/components/ProgramActions";
import { ProgramForm } from "@/components/ProgramForm";
import { Badge, eligibilityTone, OpenBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ExamplePreview } from "@/components/ExamplePreview";
import { KindIcon } from "@/components/ui/KindIcon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { db } from "@/lib/db";
import { getSessionWallet } from "@/lib/auth";
import { programView } from "@/lib/programs/server";
import { eligibilityLabel } from "@/lib/schools";

const info = {
  GIVEAWAY: { path: "giveaways", title: "Giveaways", eyebrow: "GIVEAWAYS", lede: "Fair rewards, one claim per passport.", create: "a giveaway" },
  SCHOLARSHIP: { path: "scholarships", title: "Scholarships", eyebrow: "SCHOLARSHIPS", lede: "Apply once with your verified student passport.", create: "a scholarship" },
  DISCOUNT: { path: "discounts", title: "Student discounts", eyebrow: "STUDENT DISCOUNTS", lede: "Private student offers, one code per passport.", create: "a student discount" },
  ECOSYSTEM: { path: "ecosystem", title: "Ecosystem programs", eyebrow: "ECOSYSTEM", lede: "Verified student quests with private attestations.", create: "an ecosystem program" },
} as const;
type Kind = keyof typeof info;

const period = <span className="headline-period">.</span>;
const closeDate = (value: Date | string) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });
const hasBudget = (kind: Kind) => kind === "GIVEAWAY" || kind === "SCHOLARSHIP";
const isOpen = (program: { closesAt: Date | string; remaining: number }) => new Date(program.closesAt) > new Date() && program.remaining > 0;
const exampleKinds = { GIVEAWAY: "giveaway", SCHOLARSHIP: "scholarship", DISCOUNT: "discount" } as const;

/** `children` renders inside the page frame, below the list (for example the L1 panel on /ecosystem). */
export async function ProgramList({ kind, children }: { kind: Kind; children?: ReactNode }) {
  const meta = info[kind];
  const rows = await db.program.findMany({ where: { kind }, orderBy: { closesAt: "asc" }, take: 100 }).catch(() => []);
  const views = (await Promise.all(rows.map(row => programView(row, null).catch(() => null)))).filter(view => view !== null);
  const exampleKind = kind === "ECOSYSTEM" ? null : exampleKinds[kind];

  return (
    <PageShell
      eyebrow={meta.eyebrow}
      title={<>{meta.title}{period}</>}
      lede={meta.lede}
      actions={<Link className="button button-dark" href={`/${meta.path}/new`}><Plus size={18} aria-hidden="true" /> Create {meta.create}</Link>}
    >
      {views.length ? (
        <ul className="card-grid">
          {views.map(program => {
            const open = isOpen(program);
            return (
              <li key={program.id}>
                <Link className="card card-link list-card" href={`/${meta.path}/${program.slug}`}>
                  <div className="list-card-top">
                    <KindIcon kind={kind} />
                    <OpenBadge open={open} />
                  </div>
                  <h2>{program.title}</h2>
                  <p>{program.description}</p>
                  <div className="badge-row"><Badge tone={eligibilityTone(program.eligibility)}>{eligibilityLabel(program.eligibility, program.allowedSchoolDomains)}</Badge></div>
                  <ProgressBar label="Stamps claimed" value={program.stampCount} max={program.cap} />
                  <div className="list-card-meta">
                    <span>{program.sponsor}</span>
                    <span>{open ? "Closes" : "Closed"} {closeDate(program.closesAt)}</span>
                    {hasBudget(kind) && program.budget !== null && <span>{formatTusdc(program.budget)} tUSDC left</span>}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : exampleKind ? (
        <ExamplePreview kind={exampleKind} />
      ) : (
        <EmptyState title={`No ${meta.title.toLowerCase()} yet`} primary={{ href: `/${meta.path}/new`, label: `Create ${meta.create}` }} secondary={{ href: "/discover", label: "Browse events" }}>
          Create the first one for your community.
        </EmptyState>
      )}
      {children}
    </PageShell>
  );
}

export async function ProgramDetail({ kind, slug }: { kind: Kind; slug: string }) {
  const meta = info[kind];
  const row = await db.program.findUnique({ where: { slug } }).catch(() => null);
  if (!row || row.kind !== kind) notFound();
  const program = await programView(row, await getSessionWallet().catch(() => null));
  const open = isOpen(program);
  const award = kind === "SCHOLARSHIP" ? formatTusdc(String((program.extra as { awardAmount: string }).awardAmount)) : null;

  return (
    <PageShell
      back={{ href: `/${meta.path}`, label: `All ${meta.title.toLowerCase()}` }}
      eyebrow={`${meta.eyebrow} · ${program.sponsor}`}
      title={program.title}
      meta={<><OpenBadge open={open} /><Badge tone={eligibilityTone(program.eligibility)}>{eligibilityLabel(program.eligibility, program.allowedSchoolDomains)}</Badge></>}
      wide
    >
      <div className="detail-layout">
        <div className="detail-main">
          <section className="card" aria-labelledby="program-about">
            <div className="list-card-top">
              <h2 id="program-about">About this program</h2>
              <KindIcon kind={kind} />
            </div>
            <p className="pre-line">{program.description}</p>
          </section>
          <section className="card card-tint" aria-labelledby="program-rules">
            <h2 id="program-rules">How it works</h2>
            <ul className="check-list">
              <li><ShieldCheck size={18} aria-hidden="true" /> One stamp per passport. A second claim from the same student is rejected on-chain.</li>
              <li><Users size={18} aria-hidden="true" /> {eligibilityLabel(program.eligibility, program.allowedSchoolDomains)} can take part.</li>
              <li><CalendarClock size={18} aria-hidden="true" /> {open ? "Open until" : "Closed on"} {closeDate(program.closesAt)}.</li>
            </ul>
          </section>
        </div>

        <aside className="detail-aside" aria-label="Take part">
          <div className="card">
            <ul className="fact-list">
              {award && <li><Wallet size={18} aria-hidden="true" /><span><b>{award} tUSDC</b><small>Award per student</small></span></li>}
              {hasBudget(kind) && program.budget !== null && <li><Wallet size={18} aria-hidden="true" /><span>{formatTusdc(program.budget)} tUSDC<small>Budget left</small></span></li>}
              <li><CalendarClock size={18} aria-hidden="true" /><span>{closeDate(program.closesAt)}<small>{open ? "Closes" : "Closed"}</small></span></li>
            </ul>
            <ProgressBar label="Stamps claimed" value={program.stampCount} max={program.cap} detail={program.source === "chain" ? "Read from Avalanche Fuji" : undefined} />
            <ProgramActions program={program} />
          </div>
          {(kind === "SCHOLARSHIP" || kind === "DISCOUNT") && (
            <div className="card">
              <h2 className="aside-title">For the sponsor</h2>
              {kind === "SCHOLARSHIP" && <Link className="button button-light button-block" href={`/scholarships/${slug}/manage`}>Manage applicants <ExternalLink size={16} aria-hidden="true" /></Link>}
              {kind === "DISCOUNT" && <Link className="button button-light button-block" href={`/discounts/${slug}/redeem`}>Merchant redemption <ExternalLink size={16} aria-hidden="true" /></Link>}
            </div>
          )}
        </aside>
      </div>
    </PageShell>
  );
}

export function NewProgram({ kind }: { kind: Kind }) {
  const meta = info[kind];
  return (
    <PageShell
      back={{ href: `/${meta.path}`, label: `All ${meta.title.toLowerCase()}` }}
      eyebrow={meta.eyebrow}
      title={<>Create {meta.create}{period}</>}
      lede="Set your rules. Each passport gets one stamp on Avalanche."
    >
      <ProgramForm kind={kind} />
    </PageShell>
  );
}
