import { notFound } from "next/navigation";
import { CalendarClock, ListChecks, ShieldCheck, Users } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { PollVoting } from "@/components/PollVoting";
import { Badge, eligibilityTone, OpenBadge } from "@/components/ui/Badge";
import { db } from "@/lib/db";
import { sessionPollView } from "@/lib/polls/server";
import { eligibilityLabel } from "@/lib/schools";

export const dynamic = "force-dynamic";

export default async function PollPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const record = await db.poll.findFirst({ where: { OR: [{ id }, { slug: id }] } }).catch(() => null);
  if (!record) notFound();
  const poll = await sessionPollView(record);
  const eligibility = eligibilityLabel(poll.eligibility, poll.allowedSchoolDomains ?? []);
  const closes = new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(poll.closesAt));

  return (
    <PageShell
      back={{ href: "/polls", label: "All polls" }}
      eyebrow="POLL"
      title={poll.title}
      lede={poll.description}
      meta={<><OpenBadge open={poll.open} /><Badge tone={eligibilityTone(poll.eligibility)}>{eligibility}</Badge></>}
      wide
    >
      <div className="detail-layout">
        <div className="detail-main">
          <PollVoting poll={poll} />
        </div>
        <aside className="detail-aside" aria-label="Poll details">
          <div className="card">
            <ul className="fact-list">
              <li><CalendarClock size={18} aria-hidden="true" /><span>{closes}<small>{poll.open ? "Voting closes · Vietnam time" : "Voting closed"}</small></span></li>
              <li><Users size={18} aria-hidden="true" /><span>{eligibility}<small>Who can vote</small></span></li>
              <li><ListChecks size={18} aria-hidden="true" /><span>{poll.totalVotes} {poll.totalVotes === 1 ? "vote" : "votes"}<small>{poll.resultSource === "chain" ? "Counted on Avalanche Fuji" : "Counted by UniPass"}</small></span></li>
            </ul>
          </div>
          <div className="card card-tint">
            <h2 className="aside-title">One passport, one vote</h2>
            <ul className="check-list">
              <li><ShieldCheck size={18} aria-hidden="true" /> Each passport can vote once. A repeat vote is rejected on-chain.</li>
              <li><ShieldCheck size={18} aria-hidden="true" /> Your email is never shown with your vote.</li>
            </ul>
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
