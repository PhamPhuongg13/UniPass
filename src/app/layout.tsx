import type { Metadata, Viewport } from "next";
import { DM_Mono, DM_Sans, Space_Grotesk } from "next/font/google";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/layout.css";
import "@/styles/components.css";
import "@/styles/pages/home.css";
import "@/styles/pages/passport.css";
import "@/styles/pages/verify.css";
import "@/styles/pages/event.css";
import "@/styles/pages/organizer.css";
import "@/styles/pages/checkin.css";
import "@/styles/pages/docs.css";
import "@/styles/pages/partner.css";
import { Providers } from "./providers";

// Self-hosted by next/font: no render-blocking request to fonts.googleapis.com.
const display = Space_Grotesk({ subsets: ["latin", "vietnamese"], weight: ["500", "600", "700"], variable: "--ff-display", display: "swap" });
const body = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--ff-body", display: "swap" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--ff-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_ORIGIN || "http://localhost:3417"),
  title: "UniPass — Your student passport on Avalanche",
  description: "Verify once with your school email. Join events, vote and claim rewards — one stamp per program, enforced on Avalanche. Your email stays private.",
  openGraph: {
    title: "UniPass — Your student passport on Avalanche",
    description: "Verify once with your school email. Join events, vote and claim rewards — one stamp per program, enforced on Avalanche. Your email stays private.",
    images: [{ url: "/images/og-image.png", width: 1536, height: 804, alt: "UniPass student passport on Avalanche" }],
    type: "website",
    siteName: "UniPass",
  },
  twitter: {
    card: "summary_large_image",
    title: "UniPass — Your student passport on Avalanche",
    description: "Verify once with your school email. Join events, vote and claim rewards — one stamp per program, enforced on Avalanche. Your email stays private.",
    images: ["/images/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#fffaf1",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
