"use client";

import { getSiteContent } from "@/content/site";
import { scrollState, type NavTarget } from "@/lib/scrollState";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function MobileNavBar() {
  const locale = usePortfolioStore((s) => s.locale);
  const activeProjectId = usePortfolioStore((s) => s.activeProjectId);
  const setActiveProjectId = usePortfolioStore((s) => s.setActiveProjectId);

  if (activeProjectId) return null;

  const t = getSiteContent(locale);

  const handleNavigate = (target: NavTarget) => {
    setActiveProjectId(null);
    scrollState.scrollToSection?.(target);
  };

  return (
    <nav
      aria-label={t.nav.ariaLabel}
      className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-void)]/80 px-2 py-1 backdrop-blur-md md:hidden"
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
          className="inline-flex min-h-[44px] items-center px-3.5 text-[11px] tracking-[0.16em] text-[var(--fg-pearl)]/85 uppercase transition-colors hover:text-[var(--accent-amber)]"
        >
          {label}
        </button>
      ))}
    </nav>
  );
}
