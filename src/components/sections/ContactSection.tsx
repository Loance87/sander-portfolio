"use client";

import { getSiteContent } from "@/content/site";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import { scrollState } from "@/lib/scrollState";
import { gallerySound } from "@/lib/sound";

export function ContactSection() {
  const setCursor = usePortfolioStore((s) => s.setCursor);
  const soundEnabled = usePortfolioStore((s) => s.soundEnabled);
  const locale = usePortfolioStore((s) => s.locale);
  const t = getSiteContent(locale);

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="relative mx-auto max-w-[1440px] overflow-hidden border-t border-[var(--border-hairline)] px-5 pt-20 pb-16 md:px-12 md:pt-36 md:pb-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 select-none"
      >
        <img
          src="/og-bg.jpg"
          alt=""
          className="h-full w-full object-cover object-right opacity-35 md:opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg-void)] via-[var(--bg-void)]/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg-void)] via-transparent to-[var(--bg-void)]" />
      </div>

      <div className="relative z-10 max-w-3xl">
        <p className="text-xs tracking-[0.22em] text-[var(--accent-amber)] uppercase">
          {t.contact.eyebrow}
        </p>
        <h2
          id="contact-heading"
          className="mt-4 font-serif text-[clamp(2.6rem,5.4vw,4.8rem)] leading-[0.98] tracking-[-0.02em] text-[var(--fg-pearl)]"
        >
          {t.contact.headline}
        </h2>
        <p className="mt-6 max-w-xl text-base font-light leading-relaxed text-[var(--fg-muted)] md:text-lg">
          {t.contact.subline}
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-6">
          <a
            href={`mailto:${t.contact.email}`}
            onMouseEnter={() => {
              setCursor("pointer");
              gallerySound.playHoverTick(soundEnabled);
            }}
            onMouseLeave={() => setCursor("default")}
            className="inline-flex min-h-[44px] items-center gap-3 rounded-full border border-[var(--accent-amber)]/60 bg-[var(--accent-amber)]/10 px-6 py-2.5 text-sm tracking-[0.12em] text-[var(--fg-pearl)] transition-colors hover:bg-[var(--accent-amber)]/20"
          >
            <span>{t.contact.email}</span>
            <span aria-hidden="true">↗</span>
          </a>

          <a
            href={t.contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={() => {
              setCursor("pointer");
              gallerySound.playHoverTick(soundEnabled);
            }}
            onMouseLeave={() => setCursor("default")}
            className="inline-flex min-h-[44px] items-center gap-2 border-b border-[var(--border-hairline)] pb-0.5 text-sm tracking-[0.14em] text-[var(--fg-pearl)] uppercase transition-colors hover:border-[var(--accent-amber)] hover:text-[var(--accent-amber)]"
          >
            <span>LinkedIn</span>
            <span aria-hidden="true">↗</span>
          </a>

          <a
            href={t.contact.github}
            target="_blank"
            rel="noopener noreferrer"
            onMouseEnter={() => {
              setCursor("pointer");
              gallerySound.playHoverTick(soundEnabled);
            }}
            onMouseLeave={() => setCursor("default")}
            className="inline-flex min-h-[44px] items-center gap-2 border-b border-[var(--border-hairline)] pb-0.5 text-sm tracking-[0.14em] text-[var(--fg-pearl)] uppercase transition-colors hover:border-[var(--accent-amber)] hover:text-[var(--accent-amber)]"
          >
            <span>GitHub</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      <div className="relative z-10 mt-20 flex flex-col items-start justify-between gap-4 border-t border-[var(--border-hairline)] pt-8 pb-24 text-xs tracking-[0.16em] text-[var(--fg-muted)] uppercase sm:flex-row sm:items-center md:mt-24 md:pb-0">
        <span>© {new Date().getFullYear()} {t.name}</span>
        <div className="flex items-center gap-6">
          <span className="hidden sm:inline">{t.role}</span>
          <button
            type="button"
            onClick={() => {
              gallerySound.playHoverTick(soundEnabled);
              scrollState.scrollToSection?.("top");
            }}
            onMouseEnter={() => {
              setCursor("pointer");
              gallerySound.playHoverTick(soundEnabled);
            }}
            onMouseLeave={() => setCursor("default")}
            className="inline-flex min-h-[44px] items-center gap-2 text-[var(--fg-pearl)]/80 transition-colors hover:text-[var(--accent-amber)]"
          >
            <span>{t.backToTop}</span>
            <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
