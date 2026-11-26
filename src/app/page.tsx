import type { ReactNode } from "react";
import { formatTusdc } from "@/lib/programs/amount.mjs";
import Link from "@/components/ui/AppLink";
import Image from "next/image";
import { ArrowDown, ArrowRight, Check, ChevronRight, ShieldCheck, X } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { EventTile } from "@/components/EventTile";
import { EventRegisterButton } from "@/components/EventRegisterButton";
import { OnChainEventStatus } from "@/components/OnChainEventStatus";
import { PollVoting } from "@/components/PollVoting";
import { ProgramActions } from "@/components/ProgramActions";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { PartnerStart } from "@/components/PartnerStart";
import { PassportL1Panel } from "@/components/PassportL1Panel";
import { HomeAppTabs, type HomeAppPanel } from "@/components/home/HomeAppTabs";
import { PassportCard, type PassportStamp } from "@/components/passport/PassportCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { homeLiveData, homeStats } from "@/lib/home/live";
import { icmPublicConfig } from "@/lib/icm/contracts";
import { addressUrl, txUrl } from "@/lib/explorer";

export const dynamic = "force-dynamic";

const cases = [
  { id: "events", label: "Events", title: "Events & workshops", text: "One ticket per student, checked in with a QR code.", browse: { href: "/discover", label: "All events" }, create: { href: "/organizer/events/new", label: "Create an event" } },
  { id: "polls", label: "Polls", title: "Polls & club elections", text: "One passport, one vote, with a public tally on Avalanche.", browse: { href: "/polls", label: "All polls" }, create: { href: "/polls/new", label: "Create a poll" } },
  { id: "giveaways", label: "Giveaways", title: "Fair giveaways", text: "Rewards reach real students, one claim per passport.", browse: { href: "/giveaways", label: "All giveaways" }, create: { href: "/giveaways/new", label: "Create a giveaway" } },
  { id: "scholarships", label: "Scholarships", title: "Scholarships & grants", text: "Apply with a short answer and a private student passport.", browse: { href: "/scholarships", label: "All scholarships" }, create: { href: "/scholarships/new", label: "Create a scholarship" } },
  { id: "discounts", label: "Discounts", title: "Student discounts", text: "Unlock offers without giving your school email to a brand.", browse: { href: "/discounts", label: "All discounts" }, create: { href: "/discounts/new", label: "Create a discount" } },
  { id: "ecosystem", label: "Ecosystem", title: "Avalanche ecosystem", text: "Partners confirm a unique student with Sign in with UniPass.", browse: { href: "/developers", label: "Integration guide" }, create: { href: "/ecosystem/new", label: "Create a program" } },
] as const;

const exampleStamps: PassportStamp[] = [
  { key: "event", title: "UniHack Watch Party", kind: "Event", sampleHash: "0x8aba…4238" },
  { key: "poll", title: "Which track wins?", kind: "Poll", sampleHash: "0x54ad…19e2" },
  { key: "quest", title: "Builder Quest", kind: "ecosystem", sampleHash: "0x33bc…a908" },
  { key: "giveaway", title: "Welcome giveaway", kind: "giveaway", sampleHash: "0x79fc…210b" },
  { key: "rejected", title: "Welcome giveaway", kind: "giveaway", note: "2nd claim — rejected by the contract", rejected: true },
];

const steps = [
  { title: "Sign in", action: "Use email or Google. A wallet is created for you and UniPass pays the gas.", why: "No seed phrase, no AVAX." },
  { title: "Verify your school email", action: "Confirm a .edu.vn address once. Your passport lasts 180 days.", why: "No card photo or student ID. Only a one-way hash is stored." },
  { title: "Get stamped", action: "Join a program and the contract stamps your passport once.", why: "A second claim — even from another wallet — is rejected on-chain." },
];

const faqs = [
  ["Is UniPass KYC?", "No. You only prove that you can use a school email address. No documents."],
  ["Is my email stored?", "No. Privy sends a one-time code to your school email and UniPass keeps only a one-way hash. With the optional zkEmail proof, UniPass never sees the email at all — the proof is checked on Avalanche."],
  ["What if I lose my wallet?", "Sign in again and re-confirm your school email. Your passport moves to the new wallet and your existing stamps still count."],
  ["What about alumni who still have a school email?", "UniPass confirms access to a school email, so passports expire after 180 days and must be renewed."],
  ["Do I pay anything?", "No. UniPass covers the network fees."],
] as const;

export default async function Home() {
  const [live, stats] = await Promise.all([homeLiveData(), homeStats()]);
  const icm = icmPublicConfig();
  const passport = live.passport;
  const passportReady = passport?.active === true;

  const empty = (title: string, href: string, label: string) => <EmptyState headingLevel={3} title={title} primary={{ href, label }} />;

  const programList = (programs: typeof live.giveaways, eyebrow: (program: (typeof live.giveaways)[number]) => string, showBudget: boolean) => (
    <div className="home-program-list">
      {programs.map(program => (
        <article key={program.id}>
          <div className="home-widget-head">
            <p className="eyebrow">{eyebrow(program)}</p>
            <h3>{program.title}</h3>
            <p>{program.description}</p>
            {showBudget && <p>Budget left: {formatTusdc(program.budget ?? "0")} tUSDC</p>}
            <ProgressBar label="Stamps claimed" value={program.stampCount} max={program.cap} />
          </div>
          <ProgramActions program={program} passportReady={passportReady} />
        </article>
      ))}
    </div>
  );

  const widgets: Record<(typeof cases)[number]["id"], ReactNode> = {
    events: live.events.length ? (
      <div className="home-event-list">
        {live.events.map((item, index) => (
          <div className="home-event-item" key={item.card.id}>
            <EventTile event={item.card} />
            {index === 0 && (
              <div className="tool-panel home-event-action">
                <OnChainEventStatus eventId={item.chainEventId} />
                <EventRegisterButton eventId={item.chainEventId} metadataId={item.card.id} wallet={live.wallet} eligibility={item.card.eligibility} allowedSchoolDomains={item.card.allowedSchoolDomains} passportReady={passportReady} />
              </div>
            )}
          </div>
        ))}
      </div>
    ) : empty("No upcoming events right now", "/organizer/events/new", "Create an event"),
    polls: live.poll ? (
      <div>
        <div className="home-widget-head">
          <p className="eyebrow">{live.poll.open ? "VOTING OPEN" : "POLL CLOSED"}</p>
          <h3>{live.poll.title}</h3>
          <p>{live.poll.description}</p>
        </div>
        <PollVoting poll={live.poll} passportReady={passportReady} />
      </div>
    ) : empty("No polls right now", "/polls/new", "Create a poll"),
    giveaways: live.giveaways.length
      ? programList(live.giveaways, program => `${program.sponsor} · GIVEAWAY`, true)
      : empty("No open giveaway right now", "/giveaways/new", "Create a giveaway"),
    scholarships: live.scholarships.length
      ? programList(live.scholarships, program => `${program.sponsor} · SCHOLARSHIP`, true)
      : empty("No open scholarship right now", "/scholarships/new", "Create a scholarship"),
    discounts: live.discounts.length
      ? programList(live.discounts, program => `${program.sponsor} · STUDENT OFFER`, false)
      : empty("No open discount right now", "/discounts/new", "Create a discount"),
    ecosystem: (
      <>
        <div className="tool-panel home-partner">
          <p className="eyebrow">AVALANCHE BUILDERS</p>
          <h3>Builder Quest</h3>
          <p>Prove you are a unique verified student and unlock the quest reward.</p>
          {live.partner
            ? <PartnerStart programId={live.partner.id} />
            : <Link className="text-link" href="/ecosystem/new">Create the Builder Quest program <ArrowRight size={16} aria-hidden="true" /></Link>}
        </div>
        {icm && <PassportL1Panel config={icm} />}
      </>
    ),
  };

  const panels: HomeAppPanel[] = cases.map(item => ({
    id: item.id,
    label: item.label,
    content: (
      <>
        <div className="demo-panel-intro">
          <h3>{item.title}</h3>
          <p>{item.text}</p>
          <div className="link-row">
            <Link className="text-link" href={item.browse.href}>{item.browse.label} <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link className="text-link" href={item.create.href}>{item.create.label} <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
        <div className="home-live">{widgets[item.id]}</div>
      </>
    ),
  }));

  const realStamps: PassportStamp[] = passport?.recentStamps?.map(stamp => ({ key: stamp.txHash, title: stamp.title, kind: stamp.kind, txHash: stamp.txHash })) ?? [];

  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="home-page page-arrive">
        {/* ---------- Hero ---------- */}
        <section className="container home-hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">UNIPASS · ON AVALANCHE</p>
            <h1 className="hero-title" id="hero-title">Your student <span className="hero-title-highlight">passport.</span></h1>
            <p className="hero-sub">Verify once with your school email. Join events, vote, claim rewards and unlock student offers — one stamp per program, enforced on Avalanche. Your email stays private.</p>
            <div className="hero-ctas">
              {passportReady
                ? <Link className="button button-dark" href="/my-passport">Open my passport <ArrowRight size={18} aria-hidden="true" /></Link>
                : <Link className="button button-dark" href="/verify-student">Get your UniPass <ArrowRight size={18} aria-hidden="true" /></Link>}
              <a className="button button-light" href="#demo">See live demos <ArrowDown size={18} aria-hidden="true" /></a>
            </div>
            <ul className="hero-points">
              <li><Check size={16} aria-hidden="true" /> No seed phrase</li>
              <li><Check size={16} aria-hidden="true" /> Gas paid by UniPass</li>
              <li><Check size={16} aria-hidden="true" /> Email never on-chain</li>
            </ul>
          </div>
          <div className="hero-passport">
            {live.wallet && !passportReady && (
              <p className="passport-prompt">Your passport isn&apos;t verified yet. <Link href="/verify-student">Verify your school email <ArrowRight size={14} aria-hidden="true" /></Link></p>
            )}
            {passportReady && passport ? (
              <PassportCard
                heading="Verified student"
                school={passport.school}
                status="Verified"
                expiresAt={passport.expiresAt}
                wallet={live.wallet}
                zkDomain={passport.zkDomain}
                stamps={realStamps}
                stampCountLabel={`${passport.stampCount} VERIFIED`}
                emptyText="No stamps yet. Try a live demo below."
                footer={<Link className="text-link" href="/my-passport">View full passport <ArrowRight size={16} aria-hidden="true" /></Link>}
              />
            ) : (
              <PassportCard
                heading="Verified student"
                school="Example passport"
                status="Illustration of a student passport"
                stamps={exampleStamps}
                stampCountLabel="04 ILLUSTRATED"
              />
            )}
          </div>
        </section>

        {/* ---------- Live stats ---------- */}
        <section className="live-stats" aria-labelledby="stats-title">
          <div className="container">
            <p className="eyebrow" id="stats-title">LIVE ON AVALANCHE FUJI</p>
            <div className="live-stats-grid">
              <div><strong>{stats.passports ?? "—"}</strong><span>{stats.passportLabel}</span></div>
              <div><strong>{stats.stamps ?? "—"}</strong><span>{stats.stamps === 1 ? "stamp issued" : "stamps issued"}</span></div>
              <div><a href="#contracts"><strong>{stats.contracts.length}</strong><span>contracts live ↓</span></a></div>
              <div><strong>{stats.proofs ?? "—"}</strong><span>{stats.proofs === 1 ? "ZK proof verified" : "ZK proofs verified"}</span></div>
            </div>
          </div>
        </section>

        {/* ---------- How it works ---------- */}
        <section className="section container" aria-labelledby="how-title">
          <div className="section-head">
            <p className="eyebrow">HOW IT WORKS</p>
            <h2 id="how-title">One quick check. Many doors open.</h2>
          </div>
          <ol className="home-steps">
            {steps.map((step, i) => (
              <li className="card home-step-card" key={step.title}>
                <span className="step-number">0{i + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.action}</p>
                <p className="step-why"><ShieldCheck size={16} aria-hidden="true" /> {step.why}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- Use cases ---------- */}
        <section className="section container" id="apps" aria-labelledby="apps-title">
          <div className="section-head">
            <p className="eyebrow">WHERE YOU CAN USE IT</p>
            <h2 id="apps-title">One passport, six kinds of programs.</h2>
          </div>
          <ul className="use-case-grid">
            {cases.map(item => (
              <li className="card use-case-card" key={item.id}>
                <Image src={`/images/use-${item.id}.png`} width={64} height={64} alt="" />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <div className="use-case-links">
                  <a className="text-link" href={`#app-${item.id}`}>Try it live <ArrowDown size={16} aria-hidden="true" /></a>
                  <Link className="text-link" href={item.browse.href}>{item.browse.label} <ArrowRight size={16} aria-hidden="true" /></Link>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- Live demo ---------- */}
        <section className="section section-alt" id="demo" aria-labelledby="demo-title">
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">LIVE DEMO · REAL CONTRACTS ON FUJI</p>
              <h2 id="demo-title">Try it right here.</h2>
              <p>Every action below runs on Avalanche Fuji testnet. {passportReady ? "Your passport is ready." : "Verify your school email to claim, vote or register."}</p>
            </div>
            <HomeAppTabs label="Live demos" panels={panels} />
          </div>
        </section>

        {/* ---------- Privacy + why Avalanche ---------- */}
        <section className="section container" id="privacy" aria-labelledby="privacy-title">
          <div className="section-head">
            <p className="eyebrow">PRIVACY · WHY AVALANCHE</p>
            <h2 id="privacy-title">Private about you. Public about the rules.</h2>
            <p>Stamps live in public Avalanche contracts, so organizers can&apos;t edit them and sponsors can check them. UniPass pays the fees, so students never need AVAX.</p>
          </div>
          <div className="privacy-grid">
            <div className="card privacy-card is-yes">
              <h3>UniPass stores</h3>
              <ul className="check-list">
                <li><Check size={16} aria-hidden="true" /> A one-way hash of your school email</li>
                <li><Check size={16} aria-hidden="true" /> Your school</li>
                <li><Check size={16} aria-hidden="true" /> Program stamps, each under a separate code</li>
              </ul>
            </div>
            <div className="card privacy-card is-no">
              <h3>UniPass never stores</h3>
              <ul className="check-list">
                <li><X size={16} aria-hidden="true" /> Your email address</li>
                <li><X size={16} aria-hidden="true" /> Your name, student ID or card photo</li>
                <li><X size={16} aria-hidden="true" /> A public list of programs tied to you</li>
              </ul>
            </div>
            <div className="card card-tint privacy-wide">
              <h3>Prove it with zkEmail</h3>
              <p>Don&apos;t want to trust UniPass? Send one email from your school mailbox. The zkEmail prover turns its DKIM signature into a zero-knowledge proof, and the UniPass contract checks it on Avalanche with the SP1 verifier. Your address never goes on-chain.</p>
              <div className="link-row">
                {stats.latestProofTx && <a className="text-link" href={txUrl(stats.latestProofTx)} target="_blank" rel="noopener noreferrer">Latest proof on Snowtrace ↗</a>}
                <Link className="text-link" href="/my-passport">Add it to your passport <ArrowRight size={16} aria-hidden="true" /></Link>
              </div>
              <details className="contracts" id="contracts">
                <summary><ChevronRight size={18} aria-hidden="true" /> View {stats.contracts.length} contracts on Avalanche Fuji</summary>
                {stats.contracts.length ? (
                  <ul className="contracts-list">
                    {stats.contracts.map(({ name, address }) => (
                      <li key={name}>
                        <a href={addressUrl(address)} target="_blank" rel="noopener noreferrer"><span>{name}</span><code>{address}</code><span aria-hidden="true">↗</span></a>
                      </li>
                    ))}
                  </ul>
                ) : <p>No contract addresses are configured.</p>}
              </details>
            </div>
          </div>
        </section>

        {/* ---------- Organizer CTA ---------- */}
        <section className="container" aria-labelledby="cta-title">
          <div className="organizer-cta">
            <div>
              <p className="eyebrow">FOR ORGANIZERS & DEVELOPERS</p>
              <h2 id="cta-title">Accept UniPass holders — <span className="cta-highlight">once per person.</span></h2>
              <p>Create a program and set its rules. The contract keeps a verifiable count while students keep their email private.</p>
            </div>
            <div>
              <div className="actions">
                <Link className="button button-dark" href="/organizer/events/new">Create an event</Link>
                <Link className="button button-light" href="/developers">Developer guide</Link>
              </div>
              <p className="cta-more">Or create a <Link href="/polls/new">poll</Link>, <Link href="/giveaways/new">giveaway</Link>, <Link href="/scholarships/new">scholarship</Link> or <Link href="/discounts/new">discount</Link>.</p>
            </div>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section className="section container faq-layout" aria-labelledby="faq-title">
          <div className="section-head">
            <p className="eyebrow">FAQ</p>
            <h2 id="faq-title">Good questions.</h2>
            <p>Building on UniPass? The <Link href="/developers">developer guide</Link> covers contracts and Sign in with UniPass.</p>
          </div>
          <div className="faq-list">
            {faqs.map(([question, answer]) => (
              <details className="disclosure" key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
