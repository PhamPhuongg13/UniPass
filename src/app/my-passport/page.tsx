import Link from "@/components/ui/AppLink";
import { ExternalLink, ShieldCheck, WalletCards } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { PassportCard, type PassportStamp } from "@/components/passport/PassportCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { KindIcon, kindLabel } from "@/components/ui/KindIcon";
import { WalletTickets } from "@/components/WalletTickets";
import { db } from "@/lib/db";
import { getSessionWallet } from "@/lib/auth";
import { schoolLabel } from "@/lib/schools";
import { txUrl } from "@/lib/explorer";
import { pollAddress } from "@/lib/contracts/poll";
import { programAddress } from "@/lib/contracts/program";
import { readZkAttestation } from "@/lib/contracts/zkemail";
import { ZkEmailProof } from "@/components/ZkEmailProof";
import { icmConfigured, readIcmStatus } from "@/lib/icm/contracts";
import { derivePollNullifier, deriveProgramNullifier, deriveWalletNullifier, getNullifierSecret } from "@/lib/eligibility/nullifier.mjs";

export const dynamic = "force-dynamic";

type HistoryItem = { key: string; kind: string; title: string; note: string; href?: string; txHash?: string | null; at?: Date | null };

const programPath: Record<string, string> = { GIVEAWAY: "giveaways", SCHOLARSHIP: "scholarships", DISCOUNT: "discounts", ECOSYSTEM: "partner-demo" };
const shortDate = (value: Date) => new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Ho_Chi_Minh" }).format(value);
const period = <span className="headline-period">.</span>;

export default async function Passport() {
  const wallet = await getSessionWallet().catch(()=>null);
  const eligibility = wallet ? await db.studentEligibility.findUnique({where:{wallet}}).catch(()=>null) : null;
  const active = Boolean(eligibility?.emailNullifier && !eligibility.revokedAt && eligibility.expiresAt > new Date());
  const zkRecord = wallet && active ? await db.zkEmailAttestation.findUnique({ where: { wallet } }).catch(() => null) : null;
  const onChainZk = wallet && active && !zkRecord ? await readZkAttestation(wallet).catch(() => null) : null;
  const zkStamp = zkRecord ? { domain: zkRecord.domain, txHash: zkRecord.txHash } : onChainZk ? { domain: onChainZk.domain, txHash: onChainZk.txHash } : null;
  const l1Stamp = wallet && icmConfigured() ? await readIcmStatus(wallet).catch(() => null) : null;
  const tickets = wallet ? await db.ticketMirror.findMany({where:{ownerWallet:wallet},include:{event:{select:{title:true,slug:true}}},orderBy:{mintedAt:"desc"}}).catch(()=>[]) : [];
  const votePolls = wallet && pollAddress() ? await db.poll.findMany({ where: { chainPollId: { not: null } }, select: { id: true, chainPollId: true, eligibility: true } }).catch(()=>[]) : [];
  const ownNullifiers = wallet && pollAddress() ? votePolls.map(poll => ({ pollId: poll.id, voterNullifier: derivePollNullifier(getNullifierSecret(), poll.eligibility === "OPEN" ? deriveWalletNullifier(getNullifierSecret(), wallet) : eligibility?.emailNullifier ?? deriveWalletNullifier(getNullifierSecret(), wallet), { chainId: 43113, contract: pollAddress()!, pollId: poll.chainPollId! }) })) : [];
  const votes = ownNullifiers.length ? await db.pollVoteMirror.findMany({ where: { OR: ownNullifiers }, include: { poll: { select: { title: true, slug: true, chainPollId: true, eligibility: true } } }, orderBy: { createdAt: "desc" } }).catch(()=>[]) : [];
  const programs = wallet && programAddress() ? await db.program.findMany({ where: { chainProgramId: { not: null } }, select: { id: true, chainProgramId: true, eligibility: true } }).catch(()=>[]) : [];
  const programNullifiers = wallet && programAddress() ? programs.map(program => ({ programId: program.id, nullifier: deriveProgramNullifier(getNullifierSecret(), program.eligibility === "OPEN" ? deriveWalletNullifier(getNullifierSecret(), wallet) : eligibility?.emailNullifier ?? deriveWalletNullifier(getNullifierSecret(), wallet), { chainId: 43113, contract: programAddress()!, programId: program.chainProgramId! }) })) : [];
  const programStamps = programNullifiers.length ? await db.programStamp.findMany({ where: { OR: programNullifiers }, include: { program: { select: { kind: true, title: true, slug: true } } }, orderBy: { createdAt: "desc" } }).catch(()=>[]) : [];

  if (!wallet) {
    return (
      <PageShell eyebrow="STUDENT PASSPORT" title={<>My passport{period}</>}>
        <EmptyState icon={WalletCards} title="Sign in to view your passport" primary={{ href: "/verify-student", label: "Get your UniPass" }} secondary={{ href: "/discover", label: "Browse events" }}>
          Use the Sign in button at the top of the page.
        </EmptyState>
      </PageShell>
    );
  }

  // One list for every stamp source, newest first. Items without a date keep their place at the end.
  const history: HistoryItem[] = [
    ...(l1Stamp?.claimedAt ? [{ key: "l1", kind: "ecosystem", title: "UniPass L1 · Campus Quest", note: "Returned to Fuji through Avalanche ICM", txHash: l1Stamp.fujiDeliveryTx, at: new Date(l1Stamp.claimedAt * 1000) }] : []),
    ...tickets.map(ticket => ({ key: `ticket-${ticket.id}`, kind: "event", title: ticket.event.title, note: "Event ticket", href: `/events/${ticket.event.slug}`, txHash: ticket.chainTx, at: ticket.mintedAt })),
    ...votes.map(vote => ({ key: `vote-${vote.id}`, kind: "poll", title: vote.poll.title, note: "Poll vote", href: `/polls/${vote.poll.slug}`, txHash: vote.chainTx, at: vote.createdAt })),
    ...programStamps.map(stamp => ({ key: `program-${stamp.id}`, kind: stamp.program.kind.toLowerCase(), title: stamp.program.title, note: kindLabel(stamp.program.kind), href: `/${programPath[stamp.program.kind]}/${stamp.program.kind === "ECOSYSTEM" ? "" : stamp.program.slug}`, txHash: stamp.chainTx, at: stamp.createdAt })),
  ].sort((a, b) => (b.at?.getTime() ?? 0) - (a.at?.getTime() ?? 0));
  const cardStamps: PassportStamp[] = history.slice(0, 4).map(item => ({ key: item.key, title: item.title, kind: item.kind, txHash: item.txHash, note: item.note }));

  return (
    <PageShell
      eyebrow="STUDENT PASSPORT"
      title={<>My passport{period}</>}
      lede={active ? "Every stamp below is a transaction on Avalanche Fuji. Your email never is." : "Verify your school email to unlock student-only events, polls and programs."}
      wide
    >
      <div className="passport-layout">
        <PassportCard
          heading={active ? "Verified student" : "Not verified yet"}
          school={active ? schoolLabel(eligibility!.senderDomain) : "No school yet"}
          status={active ? "Verified" : "Unverified"}
          expiresAt={active ? eligibility!.expiresAt : null}
          wallet={wallet}
          zkDomain={zkStamp?.domain}
          stamps={cardStamps}
          stampCountLabel={`${history.length} total`}
          footer={active ? undefined : <Link className="button button-dark button-block" href="/verify-student">Verify school email</Link>}
        />

        <div className="passport-side">
          {active && (zkStamp ? (
            <div className="card card-tint">
              <div className="list-card-top">
                <h2 className="aside-title">ZK-verified · {zkStamp.domain}</h2>
                <KindIcon kind="zk" size="sm" />
              </div>
              <p>Checked on-chain by the SP1 verifier. Your email address is not on-chain.</p>
              {zkStamp.txHash && <a className="text-link" href={txUrl(zkStamp.txHash)} target="_blank" rel="noopener noreferrer">View proof transaction <ExternalLink size={14} aria-hidden="true" /></a>}
            </div>
          ) : <ZkEmailProof wallet={wallet} />)}

          <section className="card" aria-labelledby="stamp-history">
            <h2 id="stamp-history" className="aside-title">Stamp history · {history.length}</h2>
            {history.length ? (
              <ol className="timeline">
                {history.map(item => (
                  <li className="timeline-item" key={item.key}>
                    <KindIcon kind={item.kind} size="sm" />
                    <div>
                      <b>{item.href ? <Link href={item.href}>{item.title}</Link> : item.title}</b>
                      <small>{item.note}{item.at ? ` · ${shortDate(item.at)}` : ""}</small>
                    </div>
                    {item.txHash ? <a className="text-link" href={txUrl(item.txHash)} target="_blank" rel="noopener noreferrer">View tx <ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> for {item.title} (opens Snowtrace)</span></a> : <span />}
                  </li>
                ))}
              </ol>
            ) : (
              <EmptyState headingLevel={3} icon={ShieldCheck} title="No stamps yet" primary={{ href: "/discover", label: "Browse events" }} secondary={{ href: "/polls", label: "Vote in a poll" }}>
                Register for an event or vote in a poll to get your first stamp.
              </EmptyState>
            )}
          </section>
        </div>
      </div>

      <section className="passport-section" aria-labelledby="tickets-title">
        <h2 id="tickets-title">Event tickets</h2>
        <WalletTickets walletAddress={wallet} />
      </section>
    </PageShell>
  );
}
