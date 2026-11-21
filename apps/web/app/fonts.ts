import localFont from "next/font/local";

// Fonts are self-hosted in-repo (latin-subset variable fonts, SIL OFL 1.1; see ./fonts/ for licenses).
// Do not use next/font/google: it fetches from fonts.googleapis.com at build time,
// which fails `docker compose build web` on offline or restricted networks (corporate LAN / some CI).

// Body + display: Inter (soft violet reference UI)
export const inter = localFont({
  src: "./fonts/inter-latin-variable.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

// Optional Space Grotesk kept available for legacy references
export const spaceGrotesk = localFont({
  src: "./fonts/space-grotesk-latin-variable.woff2",
  weight: "300 700",
  variable: "--font-space-grotesk",
  display: "swap",
});

// Code / mono labels
export const jbmono = localFont({
  src: "./fonts/jetbrains-mono-latin-variable.woff2",
  weight: "100 800",
  variable: "--font-jbmono",
  display: "swap",
});

export const fontVars = `${inter.variable} ${spaceGrotesk.variable} ${jbmono.variable}`;
