import Link from "@/components/ui/AppLink";
import { Check, Plus } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { Badge, eligibilityTone, OpenBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { KindIcon } from "@/components/ui/KindIcon";
import { db } from "@/lib/db";
import { getSessionWallet } from "@/lib/auth";
import { pollView } from "@/lib/polls/server";
import { eligibilityLabel } from "@/lib/schools";

export const dynamic = "force-dynamic";

const closeLabel = (value: Date | string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(value));

export default async function Polls() {
  const polls = await db.poll.findMany({ take: 100, orderBy: { closesAt: "asc" } }).catch(() => []);
  const wallet = await getSessionWallet().catch(() => null);
  const views = await Promise.all(polls.map(poll => pollView(poll, wallet).catch(() => null)));
  const sorted = views.filter(view => view !== null).sort((a, b) => Number(b.open) - Number(a.open) || new Date(a.closesAt).getTime() - new Date(b.closesAt).getTime());

  return (
    <PageShell
      eyebrow="POLLS"
      title={<>One passport, <span className="headline-highlight">one vote.</span></>}
      lede="Club elections, project showcases and decisions recorded on Avalanche."
      actions={<Link className="button button-dark" href="/polls/new"><Plus size={18} aria-hidden="true" /> Create a poll</Link>}
    >
      {sorted.length ? (
        <ul className="card-grid">
          {sorted.map(poll => (
            <li key={poll.id}>
              <Link className="card card-link list-card" href={`/polls/${poll.slug}`}>
                <div className="list-card-top">
                  <KindIcon kind="poll" />
                  <OpenBadge open={poll.open} />
                </div>
                <h2>{poll.title}</h2>
                <p>{poll.description}</p>
                <div className="badge-row">
                  <Badge tone={eligibilityTone(poll.eligibility)}>{eligibilityLabel(poll.eligibility, poll.allowedSchoolDomains)}</Badge>
                  {poll.hasVoted && <Badge tone="success"><Check size={14} aria-hidden="true" /> You voted</Badge>}
                </div>
                <div className="list-card-meta">
                  <span>{poll.totalVotes} {poll.totalVotes === 1 ? "vote" : "votes"} · {poll.options.length} options</span>
                  <span>{poll.open ? "Closes" : "Closed"} {closeLabel(poll.closesAt)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No polls yet" primary={{ href: "/polls/new", label: "Create a poll" }}>Create the first poll for your community.</EmptyState>
      )}
    </PageShell>
  );
}
