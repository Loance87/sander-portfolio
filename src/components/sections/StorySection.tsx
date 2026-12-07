"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getSiteContent } from "@/content/site";
import { usePortfolioStore } from "@/store/usePortfolioStore";

gsap.registerPlugin(ScrollTrigger);

export function StorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const locale = usePortfolioStore((s) => s.locale);
  const t = getSiteContent(locale);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-story-line]",
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 72%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="verhaal"
      ref={sectionRef}
      aria-labelledby="story-heading"
      className="relative mx-auto max-w-[1440px] border-t border-[var(--border-hairline)] px-6 py-28 md:px-12 md:py-40"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <p
            data-story-line
            className="text-xs tracking-[0.22em] text-[var(--accent-amber)] uppercase"
          >
            {t.story.eyebrow}
          </p>
          <h2
            id="story-heading"
            data-story-line
            className="mt-4 font-serif text-[clamp(2.2rem,4vw,3.6rem)] leading-[1.04] tracking-[-0.02em] text-[var(--fg-pearl)]"
          >
            {t.story.headline}
          </h2>
        </div>

        <div className="space-y-8 lg:col-span-7 lg:col-start-6">
          {t.story.lines.map((line, idx) => (
            <p
              key={idx}
              data-story-line
              className="text-xl font-light leading-relaxed text-[var(--fg-pearl)]/88 md:text-2xl md:leading-[1.5]"
            >
              {line}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
