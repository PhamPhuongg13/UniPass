import Link from "@/components/ui/AppLink";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarDays, CalendarPlus, ChevronRight, Download, MapPin, Plus, ScanLine, Search, TicketCheck, WalletCards } from "lucide-react";
import { Contract } from "ethers";
import { PageShell } from "@/components/layout/PageShell";
import { EventDraftForm } from "@/components/EventDraftForm";
import { db } from "@/lib/db";
import { getSessionWallet } from "@/lib/auth";
import { EventTile } from "@/components/EventTile";
import { categories, categoryLabel, dateLabel, filterEvents, type EventCardData } from "@/lib/events/catalog";
import { getPublicEvents } from "@/lib/events/server";
import { ShareButton } from "@/components/ShareButton";
import { EventRegisterButton } from "@/components/EventRegisterButton";
import { WalletTickets } from "@/components/WalletTickets";
import { CheckInMVP } from "@/components/CheckInMVP";
import { OnChainEventStatus } from "@/components/OnChainEventStatus";
import { PublishEventOnChainButton } from "@/components/PublishEventOnChainButton";
import { TicketDetailClient } from "@/components/TicketDetailClient";
import { EventStaffManager } from "@/components/EventStaffManager";
import { StudentEmailVerification } from "@/components/StudentEmailVerification";
import { EmptyState } from "@/components/ui/EmptyState";
import { ExamplePreview } from "@/components/ExamplePreview";
import { FilterChip } from "@/components/ui/FilterChip";
import { PendingRegion } from "@/components/layout/PendingRegion";
import { Notice } from "@/components/ui/Notice";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ScrollSpyNav } from "@/components/ui/ScrollSpyNav";
import { canCheckInEvent } from "@/lib/contracts/check-in-staff";
import { createReadOnlyFujiProvider, EVENT_MANAGER_ADDRESS } from "@/lib/contracts/chain";
import { shortHash } from "@/lib/explorer";
import { eligibilityLabel, schoolLabel } from "@/lib/schools";

export const dynamic = "force-dynamic";

const period = <span className="headline-period">.</span>;

async function registrationCount(eventId: string, chainEventId: string | null, capacity: number | null) {
  const mirror = Math.max(
    await db.ticketMirror.count({ where: { eventId } }).catch(() => 0),
    await db.registrationMirror.count({ where: { eventId, status: { not: "FAILED" } } }).catch(() => 0),
  );
  if (!chainEventId || !EVENT_MANAGER_ADDRESS) return { minted: mirror, capacity };
  const provider = createReadOnlyFujiProvider();
  try {
    const manager = new Contract(EVENT_MANAGER_ADDRESS, ["function getEvent(uint256) view returns ((uint256 id,address organizer,uint256 capacity,uint256 minted,uint256 registrationDeadline,bool active))"], provider);
    const chain = await manager.getFunction("getEvent")(BigInt(chainEventId));
    return { minted: Number(chain.minted), capacity: Number(chain.capacity) };
  } catch {
    return { minted: mirror, capacity };
  } finally {
    await provider.destroy();
  }
}

type Query = { category?: string; q?: string; sort?: string; eligibility?: string };

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string[] }>; searchParams: Promise<Query> }) {
  const { slug = [] } = await params;
  const route = slug.join("/");
  const query = await searchParams;

  /* ---------- /discover ---------- */
  if (route === "discover") {
    const publicData = await getPublicEvents();
    const filtered = filterEvents(publicData.events, query.q, query.category, query.sort)
      .filter(event => !query.eligibility || (query.eligibility === "OPEN" ? event.eligibility === "OPEN" : event.eligibility !== "OPEN"));
    // Switching one filter keeps the others (search, sort, the other chip group).
    const filterHref = (change: Partial<Query>) => {
      const next = { ...query, ...change };
      const params = new URLSearchParams(Object.entries(next).filter((entry): entry is [string, string] => Boolean(entry[1])));
      const qs = params.toString();
      return qs ? `/discover?${qs}` : "/discover";
    };
    const hasFilters = Boolean(query.q || query.category || query.eligibility || (query.sort && query.sort !== "soon"));
    const hasResultFilters = Boolean(query.q || query.category || query.eligibility);
    const resultsTitle = query.category ? categoryLabel(query.category as EventCardData["category"]) : "All events";
    const eligibilityChips = [["", "Everyone welcome + students"], ["OPEN", "Open to everyone"], ["STUDENT", "Students only"]] as const;

    return (
      <PageShell
        eyebrow="EVENTS ACROSS VIETNAM"
        title={<>Find events for <span className="headline-highlight">you.</span></>}
        lede="Workshops, talks, hackathons and community meetups. Register with your passport and check in with a QR code."
      >
        <form className="discover-search" role="search" action="/discover" method="get">
          <div className="search-input">
            <Search size={18} aria-hidden="true" />
            <input className="search-field" type="search" name="q" defaultValue={query.q} placeholder="Search events, topics or places" aria-label="Search events" />
          </div>
          {query.category && <input type="hidden" name="category" value={query.category} />}
          {query.eligibility && <input type="hidden" name="eligibility" value={query.eligibility} />}
          <select name="sort" defaultValue={query.sort || "soon"} aria-label="Sort events" className="search-field">
            <option value="soon">Soonest first</option>
            <option value="name">Name A–Z</option>
          </select>
          <button className="button button-dark" type="submit">Search</button>
        </form>

        <div className="filter-panel">
          <div className="filter-group">
            <span className="filter-label" id="filter-topic">Topic</span>
            <div className="chip-row is-scroll" role="group" aria-labelledby="filter-topic">
              <FilterChip param="category" value="" active={!query.category} href={filterHref({ category: undefined })}>All topics</FilterChip>
              {categories.map(category => (
                <FilterChip key={category.id} param="category" value={category.id} active={query.category === category.id} href={filterHref({ category: category.id })}>{category.label}</FilterChip>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <span className="filter-label" id="filter-who">Who can join</span>
            <div className="chip-row is-scroll" role="group" aria-labelledby="filter-who">
              {eligibilityChips.map(([value, label]) => (
                <FilterChip key={value || "all"} param="eligibility" value={value} active={(query.eligibility ?? "") === value} href={filterHref({ eligibility: value || undefined })}>{label}</FilterChip>
              ))}
            </div>
          </div>
        </div>

        {!publicData.available && <Notice tone="warning">Events are temporarily unavailable. Please try again in a moment.</Notice>}

        <section aria-labelledby="results-title">
          <div className="results-head">
            <h2 id="results-title">{resultsTitle}</h2>
            <span className="results-count" role="status">
              {filtered.length} {filtered.length === 1 ? "event" : "events"}{query.q ? ` for “${query.q}”` : ""}
              {hasFilters && <> · <Link className="text-link" href="/discover">Clear filters</Link></>}
            </span>
          </div>
          <PendingRegion label="Loading events…">
            {filtered.length ? (
              <div className="event-grid">{filtered.map(event => <EventTile key={event.id} event={event} />)}</div>
            ) : hasResultFilters ? (
              <EmptyState
                icon={CalendarDays}
                title="No matching events"
                primary={{ href: "/discover", label: "Clear filters" }}
                secondary={{ href: "/organizer/events/new", label: "Create an event" }}
              >
                Try another topic or search term, or host one for your community.
              </EmptyState>
            ) : (
              <ExamplePreview kind="event" />
            )}
          </PendingRegion>
        </section>
      </PageShell>
    );
  }

  /* ---------- /events/:id ---------- */
  if (route.startsWith("events/")) {
    const id = slug[1];
    const wallet = await getSessionWallet().catch(() => null);
    const event = await db.eventMetadata.findFirst({ where: { OR: [{ id }, { slug: id }] }, include: { organizer: { select: { name: true, wallet: true } } } }).catch(() => null);
    if (event && (event.visibility === "PUBLIC" || event.organizer.wallet === wallet)) {
      const count = await registrationCount(event.id, event.chainEventId, event.metadataCapacity);
      const isOwner = event.organizer.wallet === wallet;
      const date = (value: Date) => value.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
      const calendar = new URL("https://calendar.google.com/calendar/render");
      calendar.searchParams.set("action", "TEMPLATE");
      calendar.searchParams.set("text", event.title);
      calendar.searchParams.set("dates", `${date(event.startsAt)}/${date(event.endsAt)}`);
      calendar.searchParams.set("details", event.description);
      calendar.searchParams.set("location", event.location);
      const eligibility = eligibilityLabel(event.eligibility, event.allowedSchoolDomains);

      return (
        <PageShell
          back={{ href: "/discover", label: "All events" }}
          eyebrow={`${categoryLabel(event.category as EventCardData["category"])} · ${eligibility}`}
          title={event.title}
          lede={<>Organized by <b>{event.organizer.name}</b></>}
          wide
        >
          <div className="detail-layout event-layout">
            <figure className="event-cover">
              <Image className="event-cover-img" src={event.coverUrl || "/images/event-cover-default.png"} width={1600} height={900} sizes="(max-width: 1024px) 92vw, 760px" alt={`Cover artwork for ${event.title}`} unoptimized={Boolean(event.coverUrl)} priority />
            </figure>

            <aside className="detail-aside" aria-label="Event details and registration">
              <div className="card event-cta">
                <h2 className="sr-only">Details</h2>
                <ul className="fact-list">
                  <li><CalendarDays size={18} aria-hidden="true" /><span>{dateLabel(event.startsAt.toISOString())}<small>Vietnam time (GMT+7)</small></span></li>
                  <li><MapPin size={18} aria-hidden="true" /><span>{event.location}{event.isOnline && <small>Online event</small>}</span></li>
                  <li><TicketCheck size={18} aria-hidden="true" /><span>{eligibility}</span></li>
                </ul>
                <ProgressBar label="Registered" value={count.minted} max={count.capacity} />
                {event.chainEventId ? (
                  <>
                    <OnChainEventStatus eventId={event.chainEventId} />
                    <EventRegisterButton eventId={event.chainEventId} metadataId={event.id} wallet={wallet} eligibility={event.eligibility as "OPEN" | "STUDENT" | "SCHOOLS"} allowedSchoolDomains={event.allowedSchoolDomains} />
                  </>
                ) : (
                  <Notice>Registration opens once the organizer publishes this event on Avalanche Fuji.</Notice>
                )}
              </div>
              <div className="card">
                <h2 className="sr-only">Share and save</h2>
                <div className="action-row">
                  <ShareButton />
                  <a className="button button-light" href={calendar.toString()} target="_blank" rel="noopener noreferrer"><CalendarPlus size={16} aria-hidden="true" /> Google Calendar</a>
                  <a className="button button-light" href={`/api/events/${event.id}/ics`}><Download size={16} aria-hidden="true" /> .ics file</a>
                </div>
                {isOwner && <Link className="button button-ghost button-block aside-manage" href={`/organizer/events/${event.id}`}>Manage this event <ArrowRight size={16} aria-hidden="true" /></Link>}
                {event.chainEventId && <p className="seed-note">Avalanche Fuji event ID: {event.chainEventId}</p>}
              </div>
            </aside>

            <section className="event-about" aria-labelledby="about-title">
              <div className="tool-panel">
                <h2 id="about-title">About this event</h2>
                <p>{event.description}</p>
              </div>
            </section>
          </div>
        </PageShell>
      );
    }
    notFound();
  }

  /* ---------- /my-events ---------- */
  if (route === "my-events") {
    const wallet = await getSessionWallet().catch(() => null);
    return (
      <PageShell eyebrow="YOUR TICKETS" title={<>My tickets{period}</>} lede={wallet ? "Ownership is checked directly on Avalanche Fuji." : undefined}>
        {wallet
          ? <WalletTickets walletAddress={wallet} />
          : <EmptyState icon={WalletCards} title="Sign in to see your tickets" primary={{ href: "/discover", label: "Browse events" }}>Use the Sign in button at the top of the page.</EmptyState>}
      </PageShell>
    );
  }

  /* ---------- /tickets/:id ---------- */
  if (route.startsWith("tickets/")) {
    const wallet = await getSessionWallet().catch(() => null);
    return (
      <PageShell back={{ href: "/my-events", label: "My tickets" }} eyebrow="DIGITAL TICKET · NFT" title={<>Ticket #{slug[1]}{period}</>}>
        <TicketDetailClient tokenId={slug[1]} walletAddress={wallet ?? ""} />
      </PageShell>
    );
  }

  /* ---------- /verify-student ---------- */
  if (route === "verify-student") {
    const wallet = await getSessionWallet().catch(() => null);
    return (
      <PageShell
        eyebrow="SCHOOL EMAIL VERIFICATION"
        title={<>Get your UniPass{period}</>}
        lede="Confirm your school email once. UniPass keeps only a one-way hash — never the address itself."
      >
        <StudentEmailVerification wallet={wallet} />
      </PageShell>
    );
  }

  /* ---------- /profile ---------- */
  if (route === "profile") {
    const wallet = await getSessionWallet().catch(() => null);
    const eligibility = wallet ? await db.studentEligibility.findUnique({ where: { wallet } }).catch(() => null) : null;
    const active = Boolean(eligibility && eligibility.emailNullifier && !eligibility.revokedAt && eligibility.expiresAt > new Date());
    return (
      <PageShell eyebrow="WALLET PROFILE" title={<>Your profile{period}</>}>
        {wallet ? (
          <div className="card">
            <h2>Wallet connected</h2>
            <p className="mono">{wallet}</p>
            {active
              ? <Notice tone="success">School email verified · {schoolLabel(eligibility?.senderDomain ?? "")}</Notice>
              : <Notice tone="warning">School email not verified. <Link href="/verify-student">Verify it now</Link>.</Notice>}
          </div>
        ) : (
          <EmptyState icon={WalletCards} title="No wallet connected">Use the Sign in button at the top of the page.</EmptyState>
        )}
      </PageShell>
    );
  }

  /* ---------- /organizer/events/new ---------- */
  if (route === "organizer/events/new") {
    return (
      <PageShell
        back={{ href: "/organizer", label: "Organizer dashboard" }}
        eyebrow="FOR ORGANIZERS"
        title={<>Create an event{period}</>}
        lede="Add the event details, then confirm the Fuji transaction with your organizer wallet."
      >
        <EventDraftForm />
      </PageShell>
    );
  }

  /* ---------- /organizer/events/:id/check-in ---------- */
  if (route.startsWith("organizer/events/") && route.endsWith("/check-in")) {
    const wallet = await getSessionWallet().catch(() => null);
    const id = slug[2];
    const event = await db.eventMetadata.findFirst({ where: { OR: [{ id }, { slug: id }] }, include: { organizer: { select: { wallet: true } } } }).catch(() => null);
    if (wallet && event?.chainEventId && await canCheckInEvent(event.chainEventId, wallet, event.organizer.wallet).catch(() => false)) {
      return (
        <PageShell back={{ href: `/organizer/events/${event.id}`, label: "Manage event" }} eyebrow={`CHECK-IN · ${event.title}`} title={<>Check in attendees{period}</>}>
          <CheckInMVP metadataId={event.id} chainEventId={event.chainEventId} organizerWallet={event.organizer.wallet} />
        </PageShell>
      );
    }
    return (
      <PageShell back={{ href: "/organizer", label: "Organizer dashboard" }} title={<>Check-in is unavailable{period}</>}>
        <EmptyState icon={ScanLine} title="You can't check in attendees for this event" primary={{ href: "/organizer", label: "Organizer dashboard" }}>
          Sign in with the organizer wallet or a wallet the organizer added as check-in staff.
        </EmptyState>
      </PageShell>
    );
  }

  /* ---------- /organizer/events/:id ---------- */
  if (route.startsWith("organizer/events/")) {
    const wallet = await getSessionWallet().catch(() => null);
    const id = slug[2];
    const event = await db.eventMetadata.findFirst({ where: { OR: [{ id }, { slug: id }] }, include: { organizer: { select: { wallet: true, name: true } }, registrations: true, tickets: true } }).catch(() => null);
    if (wallet && event?.organizer.wallet === wallet) {
      const audits = await db.checkInAudit.findMany({ where: { eventId: event.id, outcome: "CHECKED_IN" }, select: { tokenId: true } }).catch(() => []);
      const checked = new Set(audits.map(row => row.tokenId));
      const attendeesByWallet = new Map<string, { tokenId: string; wallet: string; mintedAt: Date | null; checkedIn: boolean }>();
      for (const row of event.registrations) attendeesByWallet.set(row.wallet.toLowerCase(), { tokenId: "—", wallet: row.wallet, mintedAt: null, checkedIn: false });
      for (const ticket of event.tickets) attendeesByWallet.set(ticket.ownerWallet.toLowerCase(), { tokenId: ticket.tokenId, wallet: ticket.ownerWallet, mintedAt: ticket.mintedAt, checkedIn: Boolean(ticket.checkedInAt || checked.has(ticket.tokenId)) });
      const attendees = [...attendeesByWallet.values()];
      const count = await registrationCount(event.id, event.chainEventId, event.metadataCapacity);
      const checkedInCount = Math.max(attendees.filter(row => row.checkedIn).length, checked.size);

      return (
        <PageShell
          back={{ href: "/organizer", label: "Organizer dashboard" }}
          eyebrow="MANAGE EVENT"
          title={<>{event.title}{period}</>}
          actions={<>
            {event.chainEventId && <Link className="button button-dark" href={`/organizer/events/${event.id}/check-in`}><ScanLine size={18} aria-hidden="true" /> Open check-in</Link>}
            <Link className="button button-light" href={`/events/${event.slug}`}>View public page</Link>
          </>}
        >
          <ScrollSpyNav
            className="tabs manage-tabs"
            linkClassName="tab"
            label="Manage sections"
            items={[
              { id: "overview", label: "Overview" },
              { id: "attendees", label: `Attendees · ${attendees.length}` },
              { id: "edit", label: "Edit details" },
            ]}
          />

          <div className="stats-grid">
            <div className="stat"><b>{count.minted}</b><span>Registrations</span></div>
            <div className="stat"><b>{checkedInCount}</b><span>Checked in</span></div>
            <div className="stat"><b>{count.capacity ?? "—"}</b><span>Capacity</span></div>
            <div className="stat"><b>{event.visibility === "PUBLIC" ? "Public" : "Private"}</b><span>Visibility</span></div>
          </div>

          <section className="manage-section" id="overview" aria-labelledby="overview-title">
            <h2 id="overview-title">Overview</h2>
            {event.chainEventId ? (
              <OnChainEventStatus eventId={event.chainEventId} />
            ) : (
              <>
                <Notice tone="warning">This event isn&apos;t on Avalanche Fuji yet. Publish it so students can register.</Notice>
                <PublishEventOnChainButton eventId={event.id} capacity={event.metadataCapacity} deadline={event.registrationDeadline?.toISOString() ?? null} wallet={event.organizer.wallet} chainTx={event.chainTx} />
              </>
            )}
            <div className="tool-panel">
              <h3>Event details</h3>
              <ul className="fact-list">
                <li><CalendarDays size={18} aria-hidden="true" /><span>{dateLabel(event.startsAt.toISOString())}</span></li>
                <li><MapPin size={18} aria-hidden="true" /><span>{event.location}</span></li>
                <li><TicketCheck size={18} aria-hidden="true" /><span>{eligibilityLabel(event.eligibility, event.allowedSchoolDomains)}</span></li>
              </ul>
              <p>{event.description}</p>
            </div>
            {event.chainEventId && <EventStaffManager metadataEventId={event.id} chainEventId={event.chainEventId} organizerWallet={event.organizer.wallet} />}
          </section>

          <section className="manage-section" id="attendees" aria-labelledby="attendees-title">
            <h2 id="attendees-title">Attendees</h2>
            {attendees.length ? (
              <div className="table-wrap">
                <table className="table table-stack">
                  <thead><tr><th scope="col">Ticket #</th><th scope="col">Wallet</th><th scope="col">Minted</th><th scope="col">Check-in</th></tr></thead>
                  <tbody>
                    {attendees.map((row, index) => (
                      <tr key={`${row.tokenId}-${index}`}>
                        <td data-label="Ticket #">{row.tokenId}</td>
                        <td data-label="Wallet"><code title={row.wallet}>{shortHash(row.wallet)}</code></td>
                        <td data-label="Minted">{row.mintedAt ? dateLabel(row.mintedAt.toISOString()) : "—"}</td>
                        <td data-label="Check-in">{row.checkedIn ? <span className="badge badge-success">Checked in</span> : <span className="badge">Not yet</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState headingLevel={3} icon={TicketCheck} title="No registrations yet" primary={{ href: `/events/${event.slug}`, label: "Open public page" }}>
                Share the public page to get your first attendees.
              </EmptyState>
            )}
          </section>

          <section className="manage-section" id="edit" aria-labelledby="edit-title">
            <h2 id="edit-title">Edit details</h2>
            <EventDraftForm event={{ id: event.id, title: event.title, description: event.description, category: event.category, startsAt: event.startsAt.toISOString(), endsAt: event.endsAt.toISOString(), location: event.location, isOnline: event.isOnline, metadataCapacity: event.metadataCapacity, registrationDeadline: event.registrationDeadline?.toISOString() ?? null, coverUrl: event.coverUrl, eligibility: event.eligibility, allowedSchoolDomains: event.allowedSchoolDomains }} />
          </section>
        </PageShell>
      );
    }
    return (
      <PageShell back={{ href: "/organizer", label: "Organizer dashboard" }} title={<>This page is unavailable{period}</>}>
        <EmptyState icon={WalletCards} title="Only the organizer can manage this event" primary={{ href: "/organizer", label: "Organizer dashboard" }}>
          Sign in with the wallet that created the event.
        </EmptyState>
      </PageShell>
    );
  }

  /* ---------- /organizer ---------- */
  if (route === "organizer") {
    const wallet = await getSessionWallet().catch(() => null);
    const owned = wallet ? await db.eventMetadata.findMany({ where: { organizer: { wallet } }, orderBy: { startsAt: "asc" }, take: 50 }).catch(() => null) : null;
    return (
      <PageShell
        eyebrow="FOR ORGANIZERS"
        title={<>Your events{period}</>}
        lede="Create event pages, review registrations and run check-in."
        actions={<Link className="button button-dark" href="/organizer/events/new"><Plus size={18} aria-hidden="true" /> Create event</Link>}
      >
        {!wallet ? (
          <EmptyState icon={WalletCards} title="Sign in to see your events">Use the Sign in button at the top of the page with your organizer wallet.</EmptyState>
        ) : owned === null ? (
          <Notice tone="warning">Your events are temporarily unavailable. Please try again in a moment.</Notice>
        ) : owned.length === 0 ? (
          <EmptyState icon={CalendarPlus} title="You haven't created an event yet" primary={{ href: "/organizer/events/new", label: "Create your first event" }}>
            Create a page and invite your community.
          </EmptyState>
        ) : (
          <div className="card">
            <h2>Events you organize · {owned.length}</h2>
            <ul className="organizer-event-list">
              {owned.map(event => (
                <li key={event.id}>
                  <Link className="organizer-event-row" href={`/organizer/events/${event.id}`}>
                    <Image className="organizer-event-cover" src={event.coverUrl || "/images/event-cover-default.png"} width={1600} height={900} sizes="96px" alt="" unoptimized={Boolean(event.coverUrl)} />
                    <span>
                      <b>{event.title}</b>
                      <small>{dateLabel(event.startsAt.toISOString())} · {event.visibility === "PUBLIC" ? "Public" : "Private"} · {event.chainEventId ? "On Fuji" : "Not published"}</small>
                    </span>
                    <ChevronRight size={18} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="card card-tint organizer-more">
          <h2>Run other programs</h2>
          <p>The same passport rules work for polls, giveaways, scholarships and student discounts.</p>
          <div className="link-row">
            <Link className="text-link" href="/polls/new">Create a poll <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link className="text-link" href="/giveaways/new">Create a giveaway <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link className="text-link" href="/scholarships/new">Create a scholarship <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link className="text-link" href="/discounts/new">Create a discount <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </PageShell>
    );
  }

  notFound();
}
