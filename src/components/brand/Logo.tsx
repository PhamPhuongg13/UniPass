import { useId } from "react";
import { BRAND_COLORS as C, MARK, MARK_VIEWBOX, WORDMARK, WORDMARK_VIEWBOX } from "./logo-paths";

type Props = { className?: string };

/** Graduate, cap and the two info lines printed on the passport cover. */
function Person({ fill }: { fill: string }) {
  return (
    <g fill={fill}>
      <path d="M51.5 35.2L64 30.9L76.5 35.2L64 39.5Z" stroke={fill} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M55.6 37V40.4C55.6 41.8 59.4 42.5 64 42.5S72.4 41.8 72.4 40.4V37L64 39.9Z" />
      <path d="M76.5 35.2L78.2 36.6V45" stroke={fill} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <rect x="76.9" y="44.2" width="2.6" height="4.8" rx="1.2" />
      <circle cx="64" cy="50.2" r="6.9" />
      <path d="M50.8 66.6V65.3C50.8 60.6 56.6 57.8 64 57.8S77.2 60.6 77.2 65.3V66.6Z" />
      <rect x="42.9" y="72.2" width="29.7" height="5.6" rx="2.8" />
      <rect x="42.9" y="81" width="29.7" height="5.6" rx="2.8" />
    </g>
  );
}

function Chain({ color }: { color: string }) {
  return (
    <>
      <path d={MARK.chain} fill="none" stroke={color} strokeWidth="2.4" />
      {MARK.nodes.map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r={MARK.nodeR} fill={color} />)}
    </>
  );
}

function Check({ color }: { color: string }) {
  return <path d={MARK.check} fill="none" stroke={color} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />;
}

/** Masks are unit-space rectangles; each one knocks a gap out of whatever sits underneath. */
function KnockOut({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="128" height="128">
      <rect width="128" height="128" fill="#fff" />
      {children}
    </mask>
  );
}

/**
 * The U + passport + shield mark.
 * `color` is the full-colour logo; `mono` paints everything in currentColor with the
 * details cut out, for dark or coloured surfaces.
 */
export function LogoMark({ className, variant = "color" }: Props & { variant?: "color" | "mono" }) {
  // Several marks can share one page, so mask ids must be unique per instance.
  const id = useId().replace(/[^\w-]/g, "");
  const flapGap = <path d={MARK.cover} stroke="#000" strokeWidth={MARK.flapGap * 2} />;
  const shieldGap = <path d={MARK.shield} stroke="#000" strokeWidth={MARK.shieldGap * 2} strokeLinejoin="round" />;

  if (variant === "mono") {
    return (
      <svg className={className} viewBox={MARK_VIEWBOX} aria-hidden="true" focusable="false">
        <defs>
          <KnockOut id={`${id}f`}>{flapGap}</KnockOut>
          <KnockOut id={`${id}s`}>{shieldGap}</KnockOut>
          <KnockOut id={`${id}d`}><Person fill="#000" /><Chain color="#000" /><Check color="#000" /></KnockOut>
        </defs>
        <g fill="currentColor" mask={`url(#${id}d)`}>
          <path d={MARK.flap} mask={`url(#${id}f)`} />
          <g mask={`url(#${id}s)`}><path d={MARK.cover} /><path d={MARK.u} /></g>
          <path d={MARK.shield} />
        </g>
      </svg>
    );
  }

  return (
    <svg className={className} viewBox={MARK_VIEWBOX} aria-hidden="true" focusable="false">
      <defs>
        <KnockOut id={`${id}f`}>{flapGap}</KnockOut>
        <KnockOut id={`${id}s`}>{shieldGap}</KnockOut>
      </defs>
      <path d={MARK.flap} fill={C.pink} mask={`url(#${id}f)`} />
      <g mask={`url(#${id}s)`}>
        <path d={MARK.cover} fill={C.pink} />
        <Person fill={C.cream} />
        <path d={MARK.u} fill={C.purple} />
        <Chain color={C.cream} />
      </g>
      <path d={MARK.shield} fill={C.lime} />
      <Check color={C.purple} />
    </svg>
  );
}

/** "UniPass" set in Rubik Bold outlines, with the lime dot on the i. Same height box as the mark. */
export function LogoWordmark({ className }: Props) {
  const [cx, cy, r] = WORDMARK.dot;
  return (
    <svg className={className} viewBox={WORDMARK_VIEWBOX} aria-hidden="true" focusable="false">
      <g transform={WORDMARK.transform}>
        <path fill={C.purple} d={WORDMARK.uni} />
        <path fill={C.pink} d={WORDMARK.pass} />
        <circle fill={C.lime} cx={cx} cy={cy} r={r} />
      </g>
    </svg>
  );
}
