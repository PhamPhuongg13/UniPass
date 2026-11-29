import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UniPass — Your student passport on Avalanche",
    short_name: "UniPass",
    description: "Verify once with your school email. Join events, vote and claim rewards on Avalanche.",
    start_url: "/",
    display: "standalone",
    background_color: "#fffaf1",
    theme_color: "#fffaf1",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
