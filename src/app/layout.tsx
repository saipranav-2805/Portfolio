import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { THEME_INIT_SCRIPT, buildThemeCss, DEFAULT_ACCENT, DEFAULT_FLAVOR } from "@/lib/catppuccin";
import { profile } from "@/data/profile";
import { SITE_URL } from "@/lib/site";
import Providers from "@/components/Providers";

const display = Instrument_Serif({ variable: "--font-display-face", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });
const sans = Hanken_Grotesk({ variable: "--font-sans-face", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-mono-face", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${profile.name} — ${profile.headline}`,
  description: profile.shortBio,
  alternates: { canonical: "/" },
  authors: [{ name: profile.name }],
  keywords: ["backend engineer", "full-stack developer", "applied AI", "FastAPI", "Node.js", "LLM", "portfolio", profile.name],
  openGraph: { title: `${profile.name} — ${profile.headline}`, description: profile.shortBio, type: "website", siteName: profile.name, locale: "en_IN" },
  twitter: { card: "summary_large_image", title: profile.name, description: profile.shortBio },
};

export const viewport: Viewport = {
  themeColor: "#1e1e2e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-flavor={DEFAULT_FLAVOR}
      data-accent={DEFAULT_ACCENT}
      data-bg="on"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <style dangerouslySetInnerHTML={{ __html: buildThemeCss() }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
