"use client";

import { useEffect, useState } from "react";
import { getSiteContent } from "@/content/site";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function GalleryLoader() {
  const heroLoaded = usePortfolioStore((s) => s.heroLoaded);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const locale = usePortfolioStore((s) => s.locale);
  const t = getSiteContent(locale);
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      if (heroLoaded) setDismissed(true);
      return;
    }

    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (heroLoaded) return 100;
        if (prev >= 92) return prev;
        return prev + Math.max(1, Math.round((92 - prev) * 0.14));
      });
    }, 45);

    // Safety fallback so loader never blocks if WebGL init takes longer
    const safetyTimer = window.setTimeout(() => {
      setProgress(100);
      setFading(true);
    }, 2400);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(safetyTimer);
    };
  }, [heroLoaded, reducedMotion]);

  useEffect(() => {
    if (!heroLoaded) return;
    setProgress(100);
    if (reducedMotion) {
      setDismissed(true);
      return;
    }
    const fadeTimer = window.setTimeout(() => setFading(true), 140);
    return () => window.clearTimeout(fadeTimer);
  }, [heroLoaded, reducedMotion]);

  useEffect(() => {
    if (!fading) return;
    const unmountTimer = window.setTimeout(() => setDismissed(true), 520);
    return () => window.clearTimeout(unmountTimer);
  }, [fading]);

  if (dismissed) return null;

  return (
    <div
      role="status"
      aria-label={t.loaderAria}
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#090C14] px-6 transition-opacity duration-500 ease-out ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="w-full max-w-xs space-y-5 text-center">
        <div className="font-serif text-5xl tracking-tight text-[var(--fg-pearl)] tabular-nums md:text-6xl">
          {String(progress).padStart(2, "0")}
        </div>

        <div className="h-px w-full overflow-hidden bg-[var(--border-hairline)]">
          <div
            className="h-full bg-[var(--accent-amber)] transition-[width] duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="text-[11px] tracking-[0.22em] text-[var(--fg-muted)] uppercase">
          {t.loaderCaption}
        </p>
      </div>
    </div>
  );
}
