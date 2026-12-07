"use client";

import { getSiteContent } from "@/content/site";
import { usePortfolioStore } from "@/store/usePortfolioStore";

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

      {/* Three-column editorial index with clean hairline rows */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-12">
        {t.skills.clusters.map((cluster, cIdx) => (
          <div
            key={cluster.title}
            className="relative border-t border-[var(--border-hairline)] pt-7"
          >
            <div className="mb-6 flex items-center gap-3">
              <span className="text-[11px] tracking-[0.22em] text-[var(--accent-amber)] tabular-nums">
                {String(cIdx + 1).padStart(2, "0")}
              </span>
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: cluster.accent }}
                aria-hidden="true"
              />
              <h3 className="font-serif text-2xl tracking-tight text-[var(--fg-pearl)] md:text-[28px]">
                {cluster.title}
              </h3>
            </div>

            <ul className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
              {cluster.items.map((item, iIdx) => (
                <li
                  key={item}
                  className="group flex items-center justify-between py-3.5 text-[15px] font-light text-[var(--fg-pearl)]/85 transition-colors duration-300 hover:text-[var(--accent-amber)]"
                >
                  <span
                    className={
                      reducedMotion
                        ? ""
                        : "transition-transform duration-300 group-hover:translate-x-1"
                    }
                  >
                    {item}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-[11px] tracking-[0.16em] text-[var(--fg-muted)]/60 tabular-nums"
                  >
                    {String(iIdx + 1).padStart(2, "0")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
