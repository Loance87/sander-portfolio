"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { getSiteContent } from "@/content/site";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import { scrollState } from "@/lib/scrollState";
import { gallerySound } from "@/lib/sound";

const HeroCanvas = dynamic(
  () => import("@/components/three/HeroCanvas").then((mod) => mod.HeroCanvas),
  { ssr: false }
);

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const heroLoaded = usePortfolioStore((s) => s.heroLoaded);
  const locale = usePortfolioStore((s) => s.locale);
  const setCursor = usePortfolioStore((s) => s.setCursor);
  const soundEnabled = usePortfolioStore((s) => s.soundEnabled);
  const t = getSiteContent(locale);

  useEffect(() => {
    const onScroll = () => {
      if (!overlayRef.current) return;
      const fade = Math.max(0, Math.min(1, window.scrollY / (window.innerHeight * 0.42)));
      overlayRef.current.style.opacity = String(1 - fade);
      if (!reducedMotion) {
        overlayRef.current.style.transform = `translate3d(0, ${-fade * 28}px, 0)`;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-hero-reveal]",
        { yPercent: 100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.05,
          stagger: 0.11,
          ease: "power4.out",
          delay: 0.15,
        }
      );

      gsap.fromTo(
        "[data-hero-fade]",
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: "power3.out",
          delay: 0.5,
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-label={t.heroAria}
      className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden px-5 pb-24 pt-20 md:px-12 md:pb-14 md:pt-28"
    >
      <HeroCanvas />

      {/* Editorial overlay — pointer-events-none so cursor interacts freely with 3D portrait */}
      <div
        ref={overlayRef}
        className="pointer-events-none relative z-20 mx-auto flex w-full max-w-[1440px] flex-col justify-end gap-10 will-change-transform md:flex-row md:items-end md:justify-between"
      >
        <div className="max-w-xl">
          <div className="overflow-hidden">
            <p
              data-hero-reveal
              className="mb-4 text-xs tracking-[0.22em] text-[var(--accent-amber)] uppercase"
            >
              {t.eyebrow}
            </p>
          </div>

          <h1 className="font-serif text-[clamp(3.25rem,7.2vw,6.8rem)] leading-[0.92] tracking-[-0.02em] text-[var(--fg-pearl)]">
            <span className="block overflow-hidden">
              <span data-hero-reveal className="block">
                {t.firstName}
              </span>
            </span>
            <span className="block overflow-hidden">
              <span data-hero-reveal className="block italic text-[var(--fg-pearl)]/90">
                {t.lastName}
              </span>
            </span>
          </h1>

          <div
            data-hero-fade
            className="mt-6 h-px w-16 bg-[var(--accent-amber)]/65"
            aria-hidden="true"
          />

          <div className="mt-5 overflow-hidden">
            <p
              data-hero-reveal
              className="max-w-md text-lg font-light leading-relaxed text-[var(--fg-pearl)]/90 md:text-xl"
            >
              {t.coreThesis}
            </p>
          </div>

          <p
            data-hero-fade
            className="mt-3 text-xs tracking-[0.18em] text-[var(--fg-muted)] uppercase"
          >
            {t.role}
          </p>
        </div>

        {/* Right gallery metadata + scroll invitation */}
        <div
          data-hero-fade
          className="flex items-center justify-between gap-6 md:flex-col md:items-end md:text-right"
        >
          <div className="hidden flex-col gap-1 text-xs tracking-[0.18em] text-[var(--fg-muted)] uppercase sm:flex">
            <span>{t.sectionTag}</span>
            <span className="text-[var(--fg-pearl)]/65">
              {heroLoaded ? t.interactionHint : t.loadingHint}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              gallerySound.playHoverTick(soundEnabled);
              scrollState.scrollToSection?.("network");
            }}
            onMouseEnter={() => {
              setCursor("pointer");
              gallerySound.playHoverTick(soundEnabled);
            }}
            onMouseLeave={() => setCursor("default")}
            className="pointer-events-auto group flex min-h-[44px] items-center gap-3 text-left transition-colors hover:text-[var(--fg-pearl)]"
          >
            <span className="text-[11px] tracking-[0.2em] text-[var(--fg-muted)] uppercase transition-colors group-hover:text-[var(--accent-amber)]">
              {t.scrollLabel}
            </span>
            <span
              className="relative block h-10 w-px overflow-hidden bg-[var(--border-hairline)]"
              aria-hidden="true"
            >
              <span className="scroll-line-indicator absolute inset-x-0 top-0 h-5 bg-[var(--accent-amber)]" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
