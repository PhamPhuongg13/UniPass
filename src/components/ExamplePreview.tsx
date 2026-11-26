import Link from "@/components/ui/AppLink";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { KindIcon } from "@/components/ui/KindIcon";

export type ExampleKind = "event" | "poll" | "giveaway" | "scholarship" | "discount";

const examples: Record<ExampleKind, {
  title: string;
  description: string;
  eligibility: string;
  eligibilityTone: "everyone" | "student";
  facts: string[];
  metrics: [string, string][];
  createHref: string;
  createLabel: string;
}> = {
  event: {
    title: "Avalanche Builder Night: Student Edition",
    description: "A campus meetup with lightning talks, wallet setup help and QR check-in for registered students.",
    eligibility: "Open to everyone",
    eligibilityTone: "everyone",
    facts: ["Friday evening · 18:30", "Innovation Hub, Ho Chi Minh City", "NFT ticket + QR check-in"],
    metrics: [["120", "seats"], ["1", "ticket per passport"], ["0", "AVAX needed"]],
    createHref: "/organizer/events/new",
    createLabel: "Create an event like this",
  },
  poll: {
    title: "Which workshop should we host next?",
    description: "A sample club poll where each verified passport gets one vote and the tally stays publicly auditable.",
    eligibility: "Students only",
    eligibilityTone: "student",
    facts: ["4 options", "7-day voting window", "Public results after voting"],
    metrics: [["1", "vote per passport"], ["4", "options"], ["100%", "auditable tally"]],
    createHref: "/polls/new",
    createLabel: "Create a poll like this",
  },
  giveaway: {
    title: "Welcome Week Student Drop",
    description: "A sample sponsor giveaway that distributes small rewards fairly, with one claim per student passport.",
    eligibility: "Students only",
    eligibilityTone: "student",
    facts: ["5 tUSDC per claim", "100 claims available", "Duplicate claims rejected"],
    metrics: [["5", "tUSDC each"], ["100", "claims"], ["1", "per passport"]],
    createHref: "/giveaways/new",
    createLabel: "Create a giveaway like this",
  },
  scholarship: {
    title: "First-Gen Builder Microgrant",
    description: "A sample microgrant application with a short answer, private eligibility check and transparent award count.",
    eligibility: "Students only",
    eligibilityTone: "student",
    facts: ["250 tUSDC award", "20 recipients", "Short answer application"],
    metrics: [["250", "tUSDC award"], ["20", "recipients"], ["1", "application each"]],
    createHref: "/scholarships/new",
    createLabel: "Create a scholarship like this",
  },
  discount: {
    title: "15% off Campus Coffee",
    description: "A sample merchant offer that gives verified students a single-use discount code without exposing their email.",
    eligibility: "Students only",
    eligibilityTone: "student",
    facts: ["15% discount", "500 single-use codes", "Merchant redemption page"],
    metrics: [["15%", "off"], ["500", "codes"], ["1", "per passport"]],
    createHref: "/discounts/new",
    createLabel: "Create a discount like this",
  },
};

export function ExamplePreview({ kind }: { kind: ExampleKind }) {
  const example = examples[kind];
  return (
    <article className="card list-card example-preview" aria-label={`${example.title} example`}>
      <div className="list-card-top">
        <KindIcon kind={kind} />
        <Badge tone="lime">Example</Badge>
      </div>
      <h3>{example.title}</h3>
      <p>{example.description}</p>
      <div className="badge-row"><Badge tone={example.eligibilityTone}>{example.eligibility}</Badge></div>
      <ul className="example-facts" aria-label="Example details">
        {example.facts.map(fact => <li key={fact}>{fact}</li>)}
      </ul>
      <div className="example-metrics">
        {example.metrics.map(([value, label]) => (
          <div key={label}><strong>{value}</strong><span>{label}</span></div>
        ))}
      </div>
      <div className="list-card-meta example-footer">
        <span>Illustrative preview · not live on-chain</span>
        <Link className="text-link" href={example.createHref}>{example.createLabel} <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </article>
  );
}
