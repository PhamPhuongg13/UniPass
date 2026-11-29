import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { KindIcon, kindLabel } from "@/components/ui/KindIcon";
import { shortHash, txUrl } from "@/lib/explorer";

export type PassportStamp = {
  key: string;
  title: string;
  /** "Event", "Poll", "GIVEAWAY", "scholarship"… — anything KindIcon understands. */
  kind: string;
  txHash?: string | null;
  /** Illustration-only hash shown as plain text (no link). */
  sampleHash?: string;
  /** Overrides the secondary line, which defaults to the kind label. */
  note?: string;
  rejected?: boolean;
};

const validUntilFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Ho_Chi_Minh" });

/**
 * The passport visual shared by the home hero and /my-passport.
 * Presentation only: callers decide whether it shows a real passport or the illustration.
 */
export function PassportCard({
  heading,
  school,
  status,
  expiresAt,
  wallet,
  zkDomain,
  stamps,
  stampCountLabel,
  emptyText = "No stamps yet.",
  footer,
}: {
  heading: string;
  school: string;
  status: string;
  expiresAt?: Date | string | null;
  wallet?: string | null;
  zkDomain?: string | null;
  stamps: PassportStamp[];
  stampCountLabel: string;
  emptyText?: string;
  footer?: ReactNode;
}) {
  return (
    <article className="passport-card" aria-label={heading}>
      <div className="pass-top">
        <span>UNIPASS · STUDENT PASSPORT</span>
        <LogoMark variant="mono" className="pass-logo" />
      </div>
      <div className="pass-identity">
        <span className="badge badge-lime">{school}</span>
        <strong>{heading}</strong>
        <small>{expiresAt ? `${status} · valid until ${validUntilFormat.format(new Date(expiresAt))}` : status}</small>
        {wallet && <code>{shortHash(wallet, 8, 4)}</code>}
        {zkDomain && <span className="badge badge-student"><ShieldCheck size={14} aria-hidden="true" /> ZK-verified · {zkDomain}</span>}
      </div>
      <div className="pass-stamps">
        <div className="pass-stamps-head"><b>Stamps</b><span>{stampCountLabel}</span></div>
        {stamps.length ? stamps.map(stamp => (
          <div className={`pass-stamp${stamp.rejected ? " is-rejected" : ""}`} key={stamp.key}>
            <KindIcon kind={stamp.kind} size="sm" />
            <span><b>{stamp.title}</b><small>{stamp.note ?? kindLabel(stamp.kind)}</small></span>
            {stamp.txHash ? (
              <a className="pass-tx" href={txUrl(stamp.txHash)} target="_blank" rel="noopener noreferrer" aria-label={`View ${stamp.title} transaction on Snowtrace`}>
                {shortHash(stamp.txHash)} ↗
              </a>
            ) : stamp.sampleHash ? <code>{stamp.sampleHash}</code> : null}
          </div>
        )) : <p className="pass-empty">{emptyText}</p>}
      </div>
      {footer && <div className="pass-foot">{footer}</div>}
    </article>
  );
}
