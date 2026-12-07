"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getSiteContent } from "@/content/site";
import { usePortfolioStore } from "@/store/usePortfolioStore";

gsap.registerPlugin(ScrollTrigger);

// Wave through four anchors (viewBox 1000×200) with flat tangents, so each step's dot sits on a crest.
const ANCHORS = [
  { x: 125, y: 60 },
  { x: 375, y: 140 },
  { x: 625, y: 55 },
  { x: 875, y: 135 },
];
const WAVE = [{ x: 0, y: 100 }, ...ANCHORS, { x: 1000, y: 100 }]
  .map((p, i, all) => {
    if (i === 0) return `M${p.x},${p.y}`;
    const prev = all[i - 1];
    const half = (p.x - prev.x) / 2;
    return `C${prev.x + half},${prev.y} ${p.x - half},${p.y} ${p.x},${p.y}`;
  })
  .join(" ");

// The SVG band sits 100px from the top of a 600px stage and is 400px tall (desktop only).
const SVG_TOP = 100;
const SVG_HEIGHT = 400;

export function ProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const lineRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const locale = usePortfolioStore((s) => s.locale);
  const t = getSiteContent(locale);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const mm = gsap.matchMedia(sectionRef);
    const stage = sectionRef.current.querySelector("ol");

    mm.add("(min-width: 768px)", () => {
      // Clip reveal instead of dash offset: dash lengths misbehave with non-scaling-stroke in Chrome.
      gsap.fromTo(
        svgRef.current,
        { clipPath: "inset(0% 100% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          ease: "none",
          scrollTrigger: { trigger: stage, start: "top 70%", end: "bottom 70%", scrub: 0.6 },
        }
      );
    });

    mm.add("(max-width: 767px)", () => {
      gsap.fromTo(
        lineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: stage, start: "top 70%", end: "bottom 70%", scrub: 0.6 },
        }
      );
    });

    mm.add("all", () => {
      gsap.utils.toArray<HTMLElement>("[data-process-step]").forEach((step) => {
        gsap.fromTo(
          step.querySelectorAll("[data-process-fade]"),
          { opacity: 0.25 },
          {
            opacity: 1,
            duration: 0.6,
            ease: "power2.out",
            scrollTrigger: { trigger: step, start: "top 65%", toggleActions: "play none none reverse" },
          }
        );
      });
    });

    return () => mm.revert();
  }, [reducedMotion, locale]);

  return (
    <section
      id="werkwijze"
      ref={sectionRef}
      aria-labelledby="process-heading"
      className="relative mx-auto max-w-[1440px] border-t border-[var(--border-hairline)] px-5 py-20 md:px-12 md:py-36"
    >
      <div className="mb-16 max-w-2xl md:mb-8">
        <p className="text-xs tracking-[0.22em] text-[var(--accent-amber)] uppercase">
          {t.process.eyebrow}
        </p>
        <h2
          id="process-heading"
          className="mt-4 font-serif text-[clamp(2.2rem,4vw,3.6rem)] leading-[1.04] tracking-[-0.02em] text-[var(--fg-pearl)]"
        >
          {t.process.headline}
        </h2>
      </div>

      <ol className="relative space-y-14 pl-10 md:h-[600px] md:space-y-0 md:pl-0">
        {/* Mobile: vertical rail */}
        <span
          ref={lineRef}
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-[3.5px] w-px origin-top bg-[var(--accent-amber)]/70 md:hidden"
        />

        {/* Desktop: drawn wave */}
        <svg
          ref={svgRef}
          aria-hidden="true"
          viewBox="0 0 1000 200"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 hidden w-full md:block"
          style={{ top: SVG_TOP, height: SVG_HEIGHT }}
        >
          <path
            d={WAVE}
            fill="none"
            stroke="var(--accent-amber)"
            strokeOpacity={0.7}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {t.process.steps.map((step, idx) => {
          const anchor = ANCHORS[idx];
          const above = idx % 2 === 0;
          const dotY = SVG_TOP + (anchor.y / 200) * SVG_HEIGHT;
          const vars = {
            "--step-x": `${anchor.x / 10}%`,
            "--step-y": `${dotY}px`,
          } as CSSProperties;

          return (
            <li
              key={step.number}
              data-process-step
              style={vars}
              className={`relative md:absolute md:left-[var(--step-x)] md:top-[var(--step-y)] md:w-[22%] md:-translate-x-1/2 ${
                above ? "md:-translate-y-full md:pb-8" : "md:pt-8"
              }`}
            >
              <span
                data-process-fade
                aria-hidden="true"
                className={`absolute top-2.5 -left-10 h-2 w-2 rounded-full bg-[var(--accent-amber)] shadow-[0_0_14px_rgba(217,167,106,0.7)] md:left-1/2 md:-translate-x-1/2 ${
                  above ? "md:top-auto md:bottom-0 md:translate-y-1/2" : "md:top-0 md:-translate-y-1/2"
                }`}
              />
              <div data-process-fade>
                <span className="text-xs tracking-[0.2em] text-[var(--accent-amber)]">
                  {step.number}
                </span>
                <h3 className="mt-2 font-serif text-2xl text-[var(--fg-pearl)] md:text-3xl">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm font-light leading-relaxed text-[var(--fg-muted)] md:text-base">
                  {step.desc}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
