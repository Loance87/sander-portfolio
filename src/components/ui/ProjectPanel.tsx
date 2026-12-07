"use client";

import { useEffect, useRef } from "react";
import { getProjects } from "@/content/projects";
import { getSiteContent } from "@/content/site";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import { gallerySound } from "@/lib/sound";
import { AetherGridVisual } from "@/components/ui/AetherGridVisual";
import { DnrVisuals } from "@/components/ui/DnrVisuals";
import { DeckGuardVisual, SeoGeoVisual } from "@/components/ui/ProjectExtraVisuals";
import { MagneticButton } from "@/components/ui/MagneticButton";

export function ProjectPanel() {
  const activeProjectId = usePortfolioStore((s) => s.activeProjectId);
  const setActiveProjectId = usePortfolioStore((s) => s.setActiveProjectId);
  const soundEnabled = usePortfolioStore((s) => s.soundEnabled);
  const locale = usePortfolioStore((s) => s.locale);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const t = getSiteContent(locale).panel;
  const projectList = getProjects(locale);
  const projectIndex = projectList.findIndex((p) => p.id === activeProjectId);
  const project = projectIndex >= 0 ? projectList[projectIndex] : null;
  const nextProject =
    projectIndex >= 0 ? projectList[(projectIndex + 1) % projectList.length] : null;

  useEffect(() => {
    if (project) {
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
      scrollContainerRef.current?.scrollTo({ top: 0 });
      window.setTimeout(() => {
        closeBtnRef.current?.focus();
      }, 60);
    } else if (lastFocusedRef.current) {
      lastFocusedRef.current.focus();
      lastFocusedRef.current = null;
    }
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveProjectId(null);
      } else if (e.key === "ArrowRight") {
        const next = projectList[(projectIndex + 1) % projectList.length];
        if (next) {
          gallerySound.playHoverTick(soundEnabled);
          setActiveProjectId(next.id);
          scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
        }
      } else if (e.key === "ArrowLeft") {
        const prev =
          projectList[(projectIndex - 1 + projectList.length) % projectList.length];
        if (prev) {
          gallerySound.playHoverTick(soundEnabled);
          setActiveProjectId(prev.id);
          scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, projectIndex, projectList, setActiveProjectId, soundEnabled]);

  if (!project) return null;

  const handleClose = () => {
    gallerySound.playToggle(false);
    setActiveProjectId(null);
  };

  const handleNext = () => {
    if (!nextProject) return;
    gallerySound.playHoverTick(soundEnabled);
    setActiveProjectId(nextProject.id);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-panel-title"
      className="fixed inset-y-0 right-0 z-50 flex w-full max-w-2xl flex-col border-l border-[var(--border-hairline)] bg-[#070A12]/92 text-[var(--fg-pearl)] shadow-2xl backdrop-blur-xl"
      data-lenis-prevent
    >
      {/* Top sticky bar */}
      <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-6 py-5 md:px-10">
        <span className="text-xs tracking-[0.2em] text-[var(--accent-amber)] uppercase">
          {String(projectIndex + 1).padStart(2, "0")} /{" "}
          {String(projectList.length).padStart(2, "0")} — {t.projectLabel}
        </span>

        <MagneticButton
          ref={closeBtnRef}
          onClick={handleClose}
          aria-label={t.closeAria}
          className="rounded-full border border-[var(--border-hairline)] px-4 py-1.5 text-xs tracking-[0.16em] text-[var(--fg-pearl)] uppercase transition-colors hover:border-[var(--accent-amber)]/60 hover:text-[var(--accent-amber)]"
        >
          {t.close}
        </MagneticButton>
      </div>

      {/* Scrollable editorial content */}
      <div
        ref={scrollContainerRef}
        className="flex-1 space-y-8 overflow-y-auto px-6 py-8 md:px-10 md:py-10"
      >
        <header>
          <h2
            id="project-panel-title"
            className="font-serif text-[clamp(2.4rem,4.5vw,3.6rem)] leading-[0.98] tracking-[-0.02em] text-[var(--fg-pearl)]"
          >
            {project.title}
          </h2>
          <p className="mt-4 text-lg font-light leading-relaxed text-[var(--fg-pearl)]/85">
            {project.oneLiner}
          </p>
        </header>

        {/* Project-specific visual */}
        <div>
          {project.id === "aethergrid" && (
            <AetherGridVisual src={project.media?.src} />
          )}
          {project.id === "dnr-recherche" && <DnrVisuals />}
          {project.id === "deckguard" && <DeckGuardVisual />}
          {project.id === "seo-geo-optimizer" && <SeoGeoVisual />}
        </div>

        {/* Highlighted business translation quote */}
        {project.businessTranslation && (
          <blockquote className="border-l-2 border-[var(--accent-amber)] pl-5 py-1">
            <p className="font-serif text-xl italic leading-relaxed text-[var(--fg-pearl)] md:text-2xl">
              &ldquo;{project.businessTranslation}&rdquo;
            </p>
          </blockquote>
        )}

        <section className="space-y-3">
          <h3 className="text-xs tracking-[0.2em] text-[var(--accent-amber)] uppercase">
            {t.idea}
          </h3>
          <p className="text-base font-light leading-relaxed text-[var(--fg-pearl)]/85">
            {project.idea}
          </p>
        </section>

        <section className="space-y-3">
          <h3 className="text-xs tracking-[0.2em] text-[var(--accent-amber)] uppercase">
            {t.built}
          </h3>
          <ul className="space-y-2.5 text-sm font-light leading-relaxed text-[var(--fg-pearl)]/85">
            {project.built.map((item, idx) => (
              <li key={idx} className="flex gap-3">
                <span className="text-[var(--accent-amber)]" aria-hidden="true">
                  —
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="grid grid-cols-1 gap-6 border-y border-[var(--border-hairline)] py-6 sm:grid-cols-2">
          <section className="space-y-2">
            <h3 className="text-xs tracking-[0.2em] text-[var(--fg-muted)] uppercase">
              {t.role}
            </h3>
            <p className="text-sm font-light leading-relaxed text-[var(--fg-pearl)]/90">
              {project.role}
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-xs tracking-[0.2em] text-[var(--fg-muted)] uppercase">
              {t.result}
            </h3>
            <p className="text-sm font-light leading-relaxed text-[var(--fg-pearl)]/90">
              {project.result}
            </p>
          </section>
        </div>

        <section className="space-y-3">
          <h3 className="text-xs tracking-[0.2em] text-[var(--accent-amber)] uppercase">
            {t.challenge}
          </h3>
          <p className="text-base font-light leading-relaxed text-[var(--fg-pearl)]/85">
            {project.challenge}
          </p>
        </section>

        <section className="space-y-3">
          <h3 className="text-xs tracking-[0.2em] text-[var(--fg-muted)] uppercase">
            {t.tech}
          </h3>
          <ul className="flex flex-wrap gap-2">
            {project.tech.map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-[var(--border-hairline)] px-3 py-1 text-xs text-[var(--fg-pearl)]/85"
              >
                {tag}
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3">
          <h3 className="text-xs tracking-[0.2em] text-[var(--fg-muted)] uppercase">
            {t.links}
          </h3>
          <div className="flex flex-wrap gap-5">
            {project.links.map((link) => {
              const isExternal = link.href.startsWith("http");
              return (
                <a
                  key={link.label}
                  href={link.href}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  onClick={() => {
                    if (!isExternal && link.href.startsWith("#")) {
                      setActiveProjectId(null);
                    }
                  }}
                  className="inline-flex min-h-[36px] items-center gap-2 border-b border-[var(--border-hairline)] pb-0.5 text-sm text-[var(--fg-pearl)] transition-colors hover:border-[var(--accent-amber)] hover:text-[var(--accent-amber)]"
                >
                  <span>{link.label}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom footer bar */}
      <div className="flex items-center justify-between gap-3 border-t border-[var(--border-hairline)] px-5 py-4 md:px-10">
        {nextProject && (
          <MagneticButton
            onClick={handleNext}
            className="min-w-0 gap-2 text-xs tracking-[0.16em] text-[var(--fg-pearl)] uppercase transition-colors hover:text-[var(--accent-amber)]"
          >
            <span className="hidden shrink-0 sm:inline">{t.nextProject}</span>
            <span className="truncate font-serif text-base normal-case tracking-normal text-[var(--accent-amber)]">
              {nextProject.title}
            </span>
            <span className="shrink-0" aria-hidden="true">
              →
            </span>
          </MagneticButton>
        )}

        <button
          type="button"
          onClick={handleClose}
          className="min-h-[44px] shrink-0 px-2 text-xs tracking-[0.16em] text-[var(--fg-muted)] uppercase transition-colors hover:text-[var(--fg-pearl)]"
        >
          <span className="hidden sm:inline">{t.escClose}</span>
          <span className="sm:hidden">{t.close}</span>
        </button>
      </div>
    </div>
  );
}
