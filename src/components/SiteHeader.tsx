"use client";
import { useEffect, useRef, useState } from "react";
import Link from "@/components/ui/AppLink";
import { usePathname } from "next/navigation";
import { usePendingNavigation } from "@/components/navigation/pending-context";
import { ChevronDown, Menu, WalletCards, X } from "lucide-react";
import { useUniPassWallet } from "@/components/WalletProvider";
import { APP_ID_STATE } from "@/lib/privy/app-id";
import { shortHash } from "@/lib/explorer";

type NavItem = { label: string; href: string; group: "explore" | "build"; match?: string[] };

const NAV: NavItem[] = [
  { label: "Events", href: "/discover", group: "explore", match: ["/discover", "/events"] },
  { label: "Polls", href: "/polls", group: "explore" },
  { label: "Giveaways", href: "/giveaways", group: "explore" },
  { label: "Scholarships", href: "/scholarships", group: "explore" },
  { label: "Discounts", href: "/discounts", group: "explore" },
  { label: "Developers", href: "/developers", group: "build" },
];

const ACCOUNT_LINKS = [
  { label: "My passport", href: "/my-passport" },
  { label: "My tickets", href: "/my-events" },
  { label: "Verify school email", href: "/verify-student" },
  { label: "Organizer dashboard", href: "/organizer" },
];

const DESKTOP_QUERY = "(min-width: 1121px)";

function isActive(pathname: string, href: string, match?: string[]) {
  return (match ?? [href]).some(path => pathname === path || pathname.startsWith(`${path}/`));
}

export function SiteHeader() {
  const { address, authenticated, login, logout, ready } = useUniPassWallet();
  // Optimistic: highlight the destination and close menus the moment a link is clicked.
  const { target } = usePendingNavigation();
  const currentPath = usePathname();
  const pathname = target?.pathname ?? currentPath;
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [lastPath, setLastPath] = useState(pathname);
  const actionsRef = useRef<HTMLDivElement>(null);
  const walletRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const signedIn = authenticated && Boolean(address);
  const configured = APP_ID_STATE === "ok";

  // Close everything on navigation (state adjusted during render, no effect needed).
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
    setAccountOpen(false);
  }

  // Lock page scroll behind the mobile drawer.
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", menuOpen);
    return () => document.documentElement.classList.remove("menu-open");
  }, [menuOpen]);

  // Escape closes whichever popover is open and returns focus to its trigger.
  useEffect(() => {
    if (!menuOpen && !accountOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (accountOpen) { setAccountOpen(false); walletRef.current?.focus(); }
      if (menuOpen) { setMenuOpen(false); menuButtonRef.current?.focus(); }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen, accountOpen]);

  // Clicking outside the account area closes the account menu.
  useEffect(() => {
    if (!accountOpen) return;
    function onPointer(event: PointerEvent) {
      if (!actionsRef.current?.contains(event.target as Node)) setAccountOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [accountOpen]);

  // The drawer only exists below the desktop breakpoint; close it if the window grows.
  useEffect(() => {
    if (!menuOpen) return;
    const query = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => { if (query.matches) setMenuOpen(false); };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [menuOpen]);

  async function copyAddress() {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setError("");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("Could not copy the wallet address.");
    }
  }

  function toggleAccount() {
    setMenuOpen(false);
    setAccountOpen(open => !open);
  }

  function toggleMenu() {
    setAccountOpen(false);
    setMenuOpen(open => !open);
  }

  const navLinks = (items: NavItem[], className?: string) => items.map(item => (
    <Link key={item.href} className={className} href={item.href} aria-current={isActive(pathname, item.href, item.match) ? "page" : undefined}>
      {item.label}
    </Link>
  ));

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      {!configured && <p className="app-banner" role="status">Sign-in is unavailable: NEXT_PUBLIC_PRIVY_APP_ID is not configured.</p>}
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand" aria-label="UniPass home">
            <span className="brand-mark" aria-hidden="true">u.</span>
            <span className="brand-word" aria-hidden="true">uni<span className="brand-heavy">pass</span></span>
          </Link>

          <nav className="main-nav" aria-label="Main">
            {navLinks(NAV)}
            {signedIn && <Link href="/my-passport" aria-current={isActive(pathname, "/my-passport") ? "page" : undefined}>My passport</Link>}
          </nav>

          <div className="nav-actions" ref={actionsRef}>
            {signedIn ? (
              <button
                ref={walletRef}
                className="wallet-button"
                type="button"
                onClick={toggleAccount}
                aria-expanded={accountOpen}
                aria-controls="account-menu"
                aria-label={`Account menu, wallet ${shortHash(address!)}`}
              >
                <WalletCards size={16} aria-hidden="true" />
                <span className="wallet-address-short">{shortHash(address!)}</span>
                <ChevronDown size={14} aria-hidden="true" />
              </button>
            ) : (
              <button
                className="wallet-button"
                type="button"
                onClick={login}
                disabled={!configured || (authenticated && !ready)}
                aria-busy={authenticated && !ready ? true : undefined}
              >
                <WalletCards size={16} aria-hidden="true" />
                Sign in
              </button>
            )}

            {signedIn && (
              <div className="account-menu" id="account-menu" hidden={!accountOpen}>
                <span className="account-address">{address}</span>
                <button type="button" onClick={() => void copyAddress()}>{copied ? "Copied ✓" : "Copy wallet address"}</button>
                {ACCOUNT_LINKS.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}
                <button type="button" onClick={() => void logout()}>Sign out</button>
                {error && <p className="menu-error" role="alert">{error}</p>}
              </div>
            )}

            <button
              ref={menuButtonRef}
              className="mobile-menu"
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={toggleMenu}
            >
              {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </div>

        <nav id="mobile-nav" className={`mobile-nav${menuOpen ? " is-open" : ""}`} aria-label="Main" hidden={!menuOpen}>
          <p className="mobile-nav-section">Explore</p>
          {navLinks(NAV.filter(item => item.group === "explore"))}
          <p className="mobile-nav-section">Your passport</p>
          {ACCOUNT_LINKS.slice(0, 3).map(link => (
            <Link key={link.href} href={link.href} aria-current={isActive(pathname, link.href) ? "page" : undefined}>{link.label}</Link>
          ))}
          <p className="mobile-nav-section">Build</p>
          <Link href="/organizer" aria-current={isActive(pathname, "/organizer") ? "page" : undefined}>Organizer dashboard</Link>
          {navLinks(NAV.filter(item => item.group === "build"))}
        </nav>
      </header>
    </>
  );
}
