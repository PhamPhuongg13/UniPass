import Link from "@/components/ui/AppLink";
import { LogoMark, LogoWordmark } from "@/components/brand/Logo";

const columns = [
  {
    title: "For students",
    links: [
      ["/discover", "Discover events"],
      ["/polls", "Polls"],
      ["/giveaways", "Giveaways"],
      ["/scholarships", "Scholarships"],
      ["/discounts", "Student discounts"],
      ["/my-passport", "My passport"],
    ],
  },
  {
    title: "For builders",
    links: [
      ["/organizer", "Organizer dashboard"],
      ["/organizer/events/new", "Create an event"],
      ["/ecosystem", "Ecosystem programs"],
      ["/developers", "Developer guide"],
      ["/partner-demo", "Partner demo"],
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand">
          <Link href="/" className="brand" aria-label="UniPass home">
            <LogoMark className="brand-mark" />
            <LogoWordmark className="brand-word" />
          </Link>
          <p className="footer-tagline">Your student passport on Avalanche. Verify once, keep your email private, get one stamp per program.</p>
        </div>
        {columns.map(column => (
          <nav className="footer-col" key={column.title} aria-label={column.title}>
            <h2>{column.title}</h2>
            <ul>
              {column.links.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}
            </ul>
          </nav>
        ))}
      </div>
      <div className="footer-bottom">
        <p>© 2026 UniPass</p>
        <p>Running on Avalanche Fuji testnet · test tokens only</p>
      </div>
    </footer>
  );
}
