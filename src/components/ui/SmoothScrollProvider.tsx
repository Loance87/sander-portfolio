"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePortfolioStore, type ActiveChapter } from "@/store/usePortfolioStore";
import { getTargetScrollY, scrollState, type NavTarget } from "@/lib/scrollState";
import { finaleProgress } from "@/lib/signature";

gsap.registerPlugin(ScrollTrigger);

function detectChapter(scrollY: number, runwayMax: number): ActiveChapter {
  if (scrollY <= runwayMax) {
    const p = scrollY / Math.max(runwayMax, 1);
    if (p < 0.18) return "hero";
    if (p < 0.62) return "dissolve";
    return "network";
  }

  const midY = window.innerHeight * 0.45;
  const sections: Array<[string, ActiveChapter]> = [
    ["contact", "contact"],
    ["werkwijze", "process"],
    ["expertise", "skills"],
    ["verhaal", "story"],
  ];

  for (const [id, chapter] of sections) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= midY) {
      return chapter;
    }
  }
  return "story";
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const setReducedMotion = usePortfolioStore((s) => s.setReducedMotion);
  const setIsTabVisible = usePortfolioStore((s) => s.setIsTabVisible);
  const setActiveChapter = usePortfolioStore((s) => s.setActiveChapter);
  const setQualityTier = usePortfolioStore((s) => s.setQualityTier);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const locale = usePortfolioStore((s) => s.locale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(mediaQuery.matches);
    updateMotion();

    mediaQuery.addEventListener("change", updateMotion);

    const isMobileOrCoarse =
      window.innerWidth < 768 ||
      window.matchMedia("(pointer: coarse)").matches;
    if (isMobileOrCoarse) {
      setQualityTier("low");
    }

    const handleVisibility = () => {
      setIsTabVisible(document.visibilityState === "visible");
    };
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      mediaQuery.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [setReducedMotion, setIsTabVisible, setQualityTier]);

  useEffect(() => {
    let lastChapter: ActiveChapter = "hero";

    const syncScroll = (scrollY: number, velocity = 0) => {
      const runwayEl = document.querySelector<HTMLElement>("[data-3d-runway]");
      const runwayHeight = runwayEl
        ? runwayEl.offsetHeight
        : document.documentElement.scrollHeight;
      const runwayMax = Math.max(runwayHeight - window.innerHeight, 1);

      const progress = Math.max(0, Math.min(1, scrollY / runwayMax));
      scrollState.raw = progress;
      scrollState.velocity = velocity;

      const pastRunway = Math.max(0, scrollY - runwayMax);
      scrollState.editorialDepth = Math.max(
        0,
        Math.min(1, pastRunway / Math.max(window.innerHeight * 0.65, 1))
      );

      const contactEl = document.getElementById("contact");
      if (contactEl) {
        const vh = window.innerHeight;
        const contactTop = contactEl.getBoundingClientRect().top;
        // On tall screens contact never rises to 35%: finish the finale where max scroll leaves it
        const maxScroll = document.documentElement.scrollHeight - vh;
        const topAtMaxScroll = contactTop - (maxScroll - scrollY);
        scrollState.finale = finaleProgress(contactTop, vh, Math.max(vh * 0.35, topAtMaxScroll));
      } else {
        scrollState.finale = 0;
      }

      const nextChapter = detectChapter(scrollY, runwayMax);
      if (nextChapter !== lastChapter) {
        lastChapter = nextChapter;
        setActiveChapter(nextChapter);
      }
    };

    if (reducedMotion) {
      const onNativeScroll = () => {
        syncScroll(window.scrollY, 0);
        scrollState.smooth = scrollState.raw;
      };
      scrollState.scrollToSection = (target: NavTarget) => {
        window.scrollTo({ top: getTargetScrollY(target) });
      };
      onNativeScroll();
      window.addEventListener("scroll", onNativeScroll, { passive: true });
      return () => {
        scrollState.scrollToSection = null;
        window.removeEventListener("scroll", onNativeScroll);
      };
    }

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
    });

    scrollState.scrollToSection = (target: NavTarget) => {
      lenis.scrollTo(getTargetScrollY(target), { duration: 1.25 });
    };

    lenis.on("scroll", (e: { scroll: number; velocity: number }) => {
      syncScroll(e.scroll, e.velocity);
      ScrollTrigger.update();
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    syncScroll(window.scrollY, 0);

    return () => {
      scrollState.scrollToSection = null;
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reducedMotion, setActiveChapter]);

  return <>{children}</>;
}
