"use client";

import { getSiteContent } from "@/content/site";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function ProcessSection() {
  const locale = usePortfolioStore((s) => s.locale);
  const t = getSiteContent(locale);

  return (
    <section
      id="werkwijze"
      aria-labelledby="process-heading"
      className="relative mx-auto max-w-[1440px] border-t border-[var(--border-hairline)] px-5 py-20 md:px-12 md:py-36"
    >
      <div className="mb-16 max-w-2xl">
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

      <ol className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {t.process.steps.map((step) => (
          <li
            key={step.number}
            className="flex flex-col justify-between border-t border-[var(--border-hairline)] pt-6"
          >
            <div>
              <span className="text-xs tracking-[0.2em] text-[var(--accent-amber)]">
                {step.number}
              </span>
              <h3 className="mt-3 font-serif text-2xl text-[var(--fg-pearl)] md:text-3xl">
                {step.title}
              </h3>
            </div>
            <p className="mt-4 text-sm font-light leading-relaxed text-[var(--fg-muted)] md:text-base">
              {step.desc}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
