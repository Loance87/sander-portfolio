"use client";

import { getSiteContent } from "@/content/site";
import { usePortfolioStore } from "@/store/usePortfolioStore";

const ORBITAL_OFFSETS = [
  "md:translate-x-0 md:translate-y-0",
  "md:translate-x-3 md:-translate-y-1",
  "md:-translate-x-2 md:translate-y-1",
  "md:translate-x-4 md:translate-y-0",
  "md:-translate-x-1 md:-translate-y-1",
  "md:translate-x-2 md:translate-y-1",
  "md:translate-x-0 md:-translate-y-0.5",
];

export function SkillsSection() {
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const locale = usePortfolioStore((s) => s.locale);
  const t = getSiteContent(locale);

  return (
    <section
      id="expertise"
      aria-labelledby="skills-heading"
      className="relative mx-auto max-w-[1440px] border-t border-[var(--border-hairline)] px-5 py-20 md:px-12 md:py-36"
    >
      <div className="mb-16 max-w-2xl">
        <p className="text-xs tracking-[0.22em] text-[var(--accent-amber)] uppercase">
          {t.skills.eyebrow}
        </p>
        <h2
          id="skills-heading"
          className="mt-4 font-serif text-[clamp(2.2rem,4vw,3.6rem)] leading-[1.04] tracking-[-0.02em] text-[var(--fg-pearl)]"
        >
          {t.skills.headline}
        </h2>
      </div>

      {/* Three organic orbital word-cloud clusters — no boring lists or progress bars */}
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-3 lg:gap-10">
        {t.skills.clusters.map((cluster, cIdx) => (
          <div
            key={cluster.title}
            className="relative border-t border-[var(--border-hairline)] pt-8"
          >
            <div className="mb-8 flex items-center gap-3">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: cluster.accent }}
                aria-hidden="true"
              />
              <h3 className="font-serif text-2xl tracking-tight text-[var(--fg-pearl)] md:text-3xl">
                {cluster.title}
              </h3>
            </div>

            <ul className="flex flex-wrap items-center gap-3.5">
              {cluster.items.map((item, iIdx) => {
                const offsetClass =
                  ORBITAL_OFFSETS[(cIdx * 3 + iIdx) % ORBITAL_OFFSETS.length];
                return (
                  <li
                    key={item}
                    className={`rounded-full border border-[var(--border-hairline)] bg-[var(--bg-void)]/55 px-4 py-2 text-sm font-light text-[var(--fg-pearl)]/88 transition-colors duration-300 hover:border-[var(--accent-amber)]/65 hover:text-[var(--accent-amber)] ${
                      reducedMotion ? "" : offsetClass
                    }`}
                  >
                    {item}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
