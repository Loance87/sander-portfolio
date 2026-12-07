"use client";

import { getSiteContent } from "@/content/site";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import { gallerySound } from "@/lib/sound";
import { scrollState, type NavTarget } from "@/lib/scrollState";
import { MagneticButton } from "@/components/ui/MagneticButton";

export function GalleryHeader() {
  const soundEnabled = usePortfolioStore((s) => s.soundEnabled);
  const toggleSound = usePortfolioStore((s) => s.toggleSound);
  const activeChapter = usePortfolioStore((s) => s.activeChapter);
  const locale = usePortfolioStore((s) => s.locale);
  const toggleLocale = usePortfolioStore((s) => s.toggleLocale);
  const setActiveProjectId = usePortfolioStore((s) => s.setActiveProjectId);
  const setCursor = usePortfolioStore((s) => s.setCursor);

  const t = getSiteContent(locale);

  const handleSoundToggle = () => {
    const next = !soundEnabled;
    toggleSound();
    gallerySound.playToggle(next);
  };

  const handleLocaleToggle = () => {
    gallerySound.playHoverTick(soundEnabled);
    toggleLocale();
  };

  const handleNavigate = (target: NavTarget) => {
    gallerySound.playHoverTick(soundEnabled);
    setActiveProjectId(null);
    scrollState.scrollToSection?.(target);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between bg-gradient-to-b from-[var(--bg-void)]/90 via-[var(--bg-void)]/50 to-transparent px-4 py-4 md:px-12 md:py-7">
      <a href="#main-content" className="skip-link visually-hidden pointer-events-auto">
        {t.skipToContent}
      </a>

      <div className="pointer-events-auto flex items-baseline gap-4">
        <span className="font-serif text-base tracking-tight text-[var(--fg-pearl)] sm:text-lg md:text-xl">
          {t.name}
        </span>
        <span className="hidden text-xs tracking-[0.2em] text-[var(--fg-muted)] uppercase lg:inline">
          {t.chapters[activeChapter]}
        </span>
      </div>

      {/* Quick editorial navigation */}
      <nav
        aria-label={t.nav.ariaLabel}
        className="pointer-events-auto hidden items-center gap-7 md:flex"
      >
        {(
          [
            ["network", t.nav.projects],
            ["story", t.nav.story],
            ["contact", t.nav.contact],
          ] as const
        ).map(([target, label]) => (
          <button
            key={target}
            type="button"
            onClick={() => handleNavigate(target)}
            onMouseEnter={() => {
              setCursor("pointer");
              gallerySound.playHoverTick(soundEnabled);
            }}
            onMouseLeave={() => setCursor("default")}
            className="min-h-[44px] px-1 text-xs tracking-[0.18em] text-[var(--fg-muted)] uppercase transition-colors hover:text-[var(--accent-amber)]"
          >
            {label}
          </button>
        ))}
      </nav>

      <div className="pointer-events-auto flex items-center gap-2.5">
        <button
          type="button"
          onClick={handleLocaleToggle}
          onMouseEnter={() => {
            setCursor("pointer");
            gallerySound.playHoverTick(soundEnabled);
          }}
          onMouseLeave={() => setCursor("default")}
          aria-label={locale === "nl" ? "Switch to English" : "Schakel naar Nederlands"}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-void)]/45 px-3.5 py-2 text-[11px] tracking-[0.16em] uppercase backdrop-blur-sm transition-colors duration-300 hover:border-[var(--accent-amber)]/50"
        >
          <span
            className={
              locale === "nl" ? "text-[var(--accent-amber)]" : "text-[var(--fg-muted)]"
            }
          >
            NL
          </span>
          <span className="text-[var(--fg-muted)]/50" aria-hidden="true">
            /
          </span>
          <span
            className={
              locale === "en" ? "text-[var(--accent-amber)]" : "text-[var(--fg-muted)]"
            }
          >
            EN
          </span>
        </button>

        <MagneticButton
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? t.soundDisableAria : t.soundEnableAria}
          onClick={handleSoundToggle}
          className="gap-3 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-void)]/45 px-4 py-2 text-xs tracking-[0.16em] text-[var(--fg-pearl)] uppercase backdrop-blur-sm transition-colors duration-300 hover:border-[var(--accent-amber)]/50 hover:text-[var(--accent-amber)]"
        >
          <span className="flex h-3 items-center gap-[2.5px]" aria-hidden="true">
            <span
              className={`w-[1.5px] rounded-full bg-current transition-all duration-300 ${
                soundEnabled ? "h-2.5 opacity-100" : "h-1 opacity-45"
              }`}
            />
            <span
              className={`w-[1.5px] rounded-full bg-current transition-all duration-300 ${
                soundEnabled ? "h-3 opacity-100" : "h-1 opacity-45"
              }`}
            />
            <span
              className={`w-[1.5px] rounded-full bg-current transition-all duration-300 ${
                soundEnabled ? "h-1.5 opacity-100" : "h-1 opacity-45"
              }`}
            />
          </span>
          <span className="hidden sm:inline">{t.soundLabel}</span>
        </MagneticButton>
      </div>
    </header>
  );
}
