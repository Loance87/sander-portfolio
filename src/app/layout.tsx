import type { Metadata } from "next";
import { Instrument_Serif, Inter_Tight } from "next/font/google";
import { siteContent } from "@/content/site";
import { SmoothScrollProvider } from "@/components/ui/SmoothScrollProvider";
import { CustomCursor } from "@/components/ui/CustomCursor";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sanderdefoer.nl"),
  title: siteContent.meta.title,
  description: siteContent.meta.description,
  keywords: [
    "Sander Defoer",
    "AI-builder",
    "Creative Technologist",
    "AI-consultant",
    "Three.js",
    "GPGPU",
    "AetherGrid",
    "DNR Recherche",
    "DeckGuard",
    "SEO GEO Optimizer",
  ],
  authors: [{ name: siteContent.name }],
  openGraph: {
    title: siteContent.meta.title,
    description: siteContent.meta.description,
    siteName: siteContent.name,
    type: "website",
    locale: "nl_NL",
  },
  twitter: {
    card: "summary_large_image",
    title: siteContent.meta.title,
    description: siteContent.meta.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="nl"
      className={`${instrumentSerif.variable} ${interTight.variable}`}
    >
      <body className="bg-[var(--bg-ink)] text-[var(--fg-pearl)] font-sans antialiased selection:bg-[var(--accent-amber)]/25 selection:text-[var(--fg-pearl)]">
        <SmoothScrollProvider>
          <div className="grain-overlay" aria-hidden="true" />
          <CustomCursor />
          {children}
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
