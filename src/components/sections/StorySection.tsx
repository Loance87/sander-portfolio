"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getSiteContent } from "@/content/site";
import { usePortfolioStore } from "@/store/usePortfolioStore";

gsap.registerPlugin(ScrollTrigger);

// One accent word per story line, matched as written in site.ts.
const ACCENT_WORDS = {
  nl: ["écht", "landen.", "code."],
  en: ["actually", "ship.", "code."],
} as const;

export function StorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const locale = usePortfolioStore((s) => s.locale);
  const t = getSiteContent(locale);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-story-word]",
        { opacity: 0.15 },
        {
          opacity: 1,
          stagger: 0.04,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            end: "bottom 60%",
            scrub: 0.6,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion, locale]);

  return (
    <section
      id="verhaal"
      ref={sectionRef}
      aria-labelledby="story-heading"
      className="relative mx-auto max-w-[1440px] border-t border-[var(--border-hairline)] px-5 py-24 md:px-12 md:py-44"
    >
      <p className="text-xs tracking-[0.22em] text-[var(--accent-amber)] uppercase">
        {t.story.eyebrow}
      </p>
      <h2
        id="story-heading"
        className="mt-4 max-w-2xl font-serif text-[clamp(1.6rem,2.4vw,2.2rem)] leading-[1.1] tracking-[-0.01em] text-[var(--fg-muted)]"
      >
        {t.story.headline}
      </h2>

      <div className="mt-16 max-w-[1180px] space-y-12 md:mt-24 md:space-y-20">
        {t.story.lines.map((line, idx) => (
          <p
            key={`${locale}-${idx}`}
            className="font-serif text-[clamp(2rem,4.2vw,3.8rem)] leading-[1.08] tracking-[-0.02em] text-[var(--fg-pearl)]"
          >
            {line.split(" ").map((word, wIdx) => (
              <span key={wIdx}>
                <span
                  data-story-word
                  className={
                    word === ACCENT_WORDS[locale][idx]
                      ? "italic text-[var(--accent-amber)]"
                      : undefined
                  }
                >
                  {word}
                </span>{" "}
              </span>
            ))}
          </p>
        ))}
      </div>
    </section>
  );
}
