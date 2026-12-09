"use client";

import { useState } from "react";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function DeckGuardVisual() {
  const locale = usePortfolioStore((s) => s.locale);
  const isEn = locale === "en";

  return (
    <div className="border border-[var(--border-hairline)] bg-[#060911] p-5">
      <figure className="relative mb-5 aspect-video w-full overflow-hidden border border-[var(--border-hairline)] bg-[#05070D]">
        <img
          src="/projects/deckguard-hero.jpg"
          alt={
            isEn
              ? "DeckGuard ultra-slim collector mailer and acrylic graded card slab"
              : "DeckGuard ultra-slanke collector mailer en acryl graded card slab"
          }
          className="h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060911]/80 via-transparent to-transparent"
        />
      </figure>

      <div className="mb-4 flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
        <span className="text-[11px] tracking-[0.18em] text-[#E6C999] uppercase">
          {isEn
            ? "Universal Hybrid Mailer · Specification"
            : "Universal Hybrid Mailer · Specificatie"}
        </span>
        <span className="text-[10px] tracking-[0.16em] text-[var(--fg-muted)] uppercase">
          deckguard.nl
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="border border-[var(--border-hairline)] bg-white/[0.02] p-3.5">
          <span className="text-[10px] tracking-[0.18em] text-[var(--fg-muted)] uppercase">
            {isEn ? "Profile" : "Formaat"}
          </span>
          <p className="mt-1 font-serif text-2xl text-[var(--fg-pearl)]">
            &lt; 32 mm
          </p>
          <p className="mt-1 text-xs text-[var(--fg-muted)]">
            {isEn ? "Letterbox parcel standard" : "PostNL brievenbuspakje-norm"}
          </p>
        </div>

        <div className="border border-[var(--border-hairline)] bg-white/[0.02] p-3.5">
          <span className="text-[10px] tracking-[0.18em] text-[var(--fg-muted)] uppercase">
            {isEn ? "Compatibility" : "Pasvorm"}
          </span>
          <p className="mt-1 font-serif text-2xl text-[var(--fg-pearl)]">
            PSA · BGS · CGC
          </p>
          <p className="mt-1 text-xs text-[var(--fg-muted)]">
            Graded slabs &amp; toploaders
          </p>
        </div>

        <div className="border border-[var(--border-hairline)] bg-white/[0.02] p-3.5">
          <span className="text-[10px] tracking-[0.18em] text-[var(--fg-muted)] uppercase">
            Focus
          </span>
          <p className="mt-1 font-serif text-2xl text-[#E6C999]">
            B2C + B2B
          </p>
          <p className="mt-1 text-xs text-[var(--fg-muted)]">
            {isEn ? "Collectors & TCG stores" : "Verzamelaars & TCG-winkels"}
          </p>
        </div>
      </div>
    </div>
  );
}

interface AuditCategory {
  key: string;
  label: string;
  score: number;
  status: "good" | "warn" | "bad";
  detail: string;
}

interface AuditResponse {
  url: string;
  overallScore: number;
  categories: AuditCategory[];
  schemas: string[];
  topFixes: string[];
}

export function SeoGeoVisual() {
  const locale = usePortfolioStore((s) => s.locale);
  const isEn = locale === "en";

  const [urlInput, setUrlInput] = useState("https://deckguard.nl");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AuditResponse | null>(null);

  const runAudit = async (targetUrl: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/seo-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: targetUrl, locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || (isEn ? "Audit failed." : "Audit mislukt."));
      } else {
        setResult(data as AuditResponse);
      }
    } catch {
      setError(
        isEn
          ? "Network error while running audit."
          : "Netwerkfout tijdens het uitvoeren van de audit."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runAudit(urlInput);
  };

  return (
    <div className="border border-[var(--border-hairline)] bg-[#060911] p-5">
      <figure className="relative mb-5 aspect-video w-full overflow-hidden border border-[var(--border-hairline)] bg-[#05070D]">
        <img
          src="/projects/seo-geo-prism.jpg"
          alt={
            isEn
              ? "Optical glass prism refracting light filaments on matte obsidian"
              : "Optisch glazen prisma dat lichtdraden breekt op mat obsidiaan"
          }
          className="h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060911]/80 via-transparent to-transparent"
        />
      </figure>

      <div className="mb-4 flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
        <span className="text-[11px] tracking-[0.18em] text-[#86C5B8] uppercase">
          {isEn
            ? "Live SEO + GEO Audit · claude-seo"
            : "Live SEO + GEO Audit · claude-seo"}
        </span>
        <span className="rounded-full border border-[#86C5B8]/40 bg-[#86C5B8]/10 px-2.5 py-0.5 text-[10px] tracking-[0.16em] text-[#86C5B8] uppercase">
          {isEn ? "Live demo" : "Live demo"}
        </span>
      </div>

      {/* URL Input & Quick Preset */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row">
        <label htmlFor="seo-audit-url" className="sr-only">
          {isEn ? "Website URL to audit" : "Website-URL om te analyseren"}
        </label>
        <input
          id="seo-audit-url"
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="https://deckguard.nl"
          className="min-h-[42px] flex-1 rounded-sm border border-[var(--border-hairline)] bg-white/[0.03] px-3.5 text-sm text-[var(--fg-pearl)] placeholder:text-[var(--fg-muted)]/60 focus:border-[#86C5B8] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[42px] items-center justify-center rounded-sm border border-[#86C5B8]/55 bg-[#86C5B8]/12 px-4 text-xs tracking-[0.16em] text-[#86C5B8] uppercase transition-colors hover:bg-[#86C5B8]/22 disabled:opacity-50"
        >
          {loading
            ? isEn
              ? "Auditing…"
              : "Analyseren…"
            : isEn
              ? "Run audit"
              : "Analyseer"}
        </button>
      </form>

      <div className="mt-2.5 flex items-center gap-2 text-[11px] text-[var(--fg-muted)]">
        <span>{isEn ? "Try:" : "Probeer:"}</span>
        <button
          type="button"
          onClick={() => {
            setUrlInput("https://deckguard.nl");
            void runAudit("https://deckguard.nl");
          }}
          className="border-b border-[var(--border-hairline)] text-[var(--fg-pearl)]/85 transition-colors hover:border-[#86C5B8] hover:text-[#86C5B8]"
        >
          deckguard.nl
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-xs text-[var(--accent-amber)]">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-5 space-y-4 border-t border-[var(--border-hairline)] pt-4">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-[10px] tracking-[0.18em] text-[var(--fg-muted)] uppercase">
                {isEn ? "Overall SEO / GEO Score" : "Totaalscore SEO / GEO"}
              </span>
              <p className="mt-0.5 truncate text-xs text-[var(--fg-pearl)]/75">
                {result.url}
              </p>
            </div>
            <div className="font-serif text-4xl text-[#86C5B8] tabular-nums">
              {result.overallScore}
              <span className="text-base text-[var(--fg-muted)]">/100</span>
            </div>
          </div>

          <div className="space-y-2">
            {result.categories.map((cat) => (
              <div
                key={cat.key}
                className="border border-[var(--border-hairline)] bg-white/[0.02] px-3 py-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[var(--fg-pearl)]">
                    {cat.label}
                  </span>
                  <span
                    className={`tabular-nums ${
                      cat.status === "good"
                        ? "text-[#86C5B8]"
                        : cat.status === "warn"
                          ? "text-[var(--accent-amber)]"
                          : "text-rose-300"
                    }`}
                  >
                    {cat.score}/100
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[var(--fg-muted)]">
                  {cat.detail}
                </p>
              </div>
            ))}
          </div>

          {result.topFixes.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] tracking-[0.18em] text-[var(--accent-amber)] uppercase">
                {isEn ? "Top recommendations" : "Belangrijkste verbeterpunten"}
              </span>
              <ul className="space-y-1 text-xs font-light text-[var(--fg-pearl)]/85">
                {result.topFixes.map((fix, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-[#86C5B8]" aria-hidden="true">
                      →
                    </span>
                    <span>{fix}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
