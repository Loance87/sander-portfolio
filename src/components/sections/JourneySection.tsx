"use client";

import { useEffect, useRef } from "react";
import { scrollState } from "@/lib/scrollState";
import { getProjects } from "@/content/projects";
import { getSiteContent } from "@/content/site";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import { gallerySound } from "@/lib/sound";

export function JourneySection() {
  const interludeRef = useRef<HTMLDivElement>(null);
  const arrivalRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const activeProjectId = usePortfolioStore((s) => s.activeProjectId);
  const setActiveProjectId = usePortfolioStore((s) => s.setActiveProjectId);
  const setHoveredProjectId = usePortfolioStore((s) => s.setHoveredProjectId);
  const setCursor = usePortfolioStore((s) => s.setCursor);
  const soundEnabled = usePortfolioStore((s) => s.soundEnabled);
  const locale = usePortfolioStore((s) => s.locale);

  const t = getSiteContent(locale);
  const projectList = getProjects(locale);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const s = scrollState.smooth;

      // Mid-journey interlude fades in around 0.25..0.44 and out 0.54..0.70
      if (interludeRef.current) {
        const fadeIn = Math.max(0, Math.min(1, (s - 0.22) / 0.16));
        const fadeOut = 1 - Math.max(0, Math.min(1, (s - 0.52) / 0.16));
        const opacity = fadeIn * fadeOut;
        interludeRef.current.style.opacity = String(opacity);
        if (!reducedMotion) {
          const yShift = (1 - fadeIn) * 18 - (1 - fadeOut) * 18;
          interludeRef.current.style.transform = `translate3d(0, ${yShift}px, 0)`;
        }
      }

      // Network arrival overlay fades in around 0.72..0.92 (and hides when a project panel is open)
      if (arrivalRef.current) {
        const baseOpacity = Math.max(0, Math.min(1, (s - 0.72) / 0.18));
        const arrivalOpacity = activeProjectId ? 0 : baseOpacity;
        arrivalRef.current.style.opacity = String(arrivalOpacity);
        if (!reducedMotion) {
          arrivalRef.current.style.transform = `translate3d(0, ${(1 - baseOpacity) * 16}px, 0)`;
        }
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleY(${Math.max(0.06, s)})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, activeProjectId]);

  return (
    <section
      aria-label={t.journeyAria}
      className="pointer-events-none relative z-20 min-h-[260svh] w-full"
    >
      {/* Fixed mid-journey & arrival overlays driven by scroll progress */}
      <div className="sticky top-0 flex h-[100svh] w-full items-center justify-center px-6 md:px-12">
        {/* Mid-journey dissolve caption */}
        <div
          ref={interludeRef}
          className="max-w-2xl rounded-full bg-[radial-gradient(ellipse_at_center,rgba(9,12,20,0.72)_0%,rgba(9,12,20,0.35)_50%,transparent_75%)] px-10 py-8 text-center opacity-0 will-change-transform"
        >
          <p className="mb-3 text-xs tracking-[0.22em] text-[var(--accent-amber)] uppercase">
            {t.journey.interludeEyebrow}
          </p>
          <h2 className="font-serif text-[clamp(2.2rem,4.6vw,4rem)] leading-[1.04] tracking-[-0.02em] text-[var(--fg-pearl)]">
            {t.journey.interludeTitleStart}
            <span className="italic">{t.journey.interludeTitleItalic}</span>.
          </h2>
          <p className="mt-4 text-base font-light text-[var(--fg-muted)] md:text-lg">
            {t.journey.interludeSub}
          </p>
        </div>

        {/* Network arrival caption + accessible project triggers */}
        <div
          ref={arrivalRef}
          className="absolute inset-x-5 bottom-24 mx-auto flex max-w-[1440px] flex-col justify-between gap-5 opacity-0 will-change-transform md:inset-x-12 md:bottom-14 md:flex-row md:items-end md:gap-6"
        >
          <div>
            <p className="mb-1.5 text-xs tracking-[0.22em] text-[var(--accent-amber)] uppercase">
              {t.journey.arrivalEyebrow}
            </p>
            <h2 className="font-serif text-[clamp(1.85rem,4vw,3.4rem)] leading-[1.05] tracking-[-0.02em] text-[var(--fg-pearl)]">
              {t.journey.arrivalTitle}
            </h2>
            <p className="mt-1.5 text-[11px] tracking-[0.14em] text-[var(--fg-muted)] uppercase sm:text-xs sm:tracking-[0.16em]">
              {t.journey.arrivalHint}
            </p>
          </div>

          <nav
            aria-label={t.nav.projects}
            className="pointer-events-auto grid grid-cols-2 gap-x-4 gap-y-1 md:flex md:flex-wrap md:items-end md:gap-x-7"
          >
            {projectList.map((project, idx) => (
              <button
                key={project.id}
                type="button"
                onClick={() => {
                  gallerySound.playToggle(true);
                  setActiveProjectId(project.id);
                }}
                onMouseEnter={() => {
                  setCursor("pointer");
                  setHoveredProjectId(project.id);
                  gallerySound.playHoverTick(soundEnabled);
                }}
                onMouseLeave={() => {
                  setCursor("default");
                  setHoveredProjectId(null);
                }}
                onFocus={() => setHoveredProjectId(project.id)}
                onBlur={() => setHoveredProjectId(null)}
                className="group inline-flex min-h-[44px] min-w-0 items-baseline gap-2.5 border-b border-[var(--border-hairline)] px-1 pt-3 pb-1.5 text-left text-[var(--fg-pearl)] transition-colors duration-300 hover:border-[var(--accent-amber)] md:gap-3 md:px-1.5"
              >
                <span className="shrink-0 text-[10px] tracking-[0.18em] text-[var(--accent-amber)] tabular-nums md:text-[11px]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="truncate font-serif text-base tracking-normal normal-case transition-colors duration-300 group-hover:text-[var(--accent-amber)] md:text-lg">
                  {project.title}
                </span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Accessible DOM summary of all projects for screen readers / non-3D navigation */}
      <div className="sr-only">
        <h2>{t.nav.projects}</h2>
        <ul>
          {projectList.map((p) => (
            <li key={p.id}>
              <h3>{p.title}</h3>
              <p>{p.oneLiner}</p>
              <p>{p.tech.join(", ")}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Minimal vertical scroll progress rail */}
      <div
        aria-hidden="true"
        className="fixed right-6 top-1/2 z-30 hidden h-28 w-px -translate-y-1/2 bg-[var(--border-hairline)] md:block"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-top bg-[var(--accent-amber)]"
          style={{ transform: "scaleY(0.06)" }}
        />
      </div>
    </section>
  );
}
