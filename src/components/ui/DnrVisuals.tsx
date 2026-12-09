"use client";

import { useEffect, useState } from "react";
import { usePortfolioStore } from "@/store/usePortfolioStore";

type TacticKey = "evidence" | "confront" | "empathy";

interface ChatLine {
  speaker: string;
  isDetective: boolean;
  tag?: string;
  text: string;
}

interface TacticBranch {
  label: string;
  blockedFact: string;
  lines: ChatLine[];
}

const BRANCHES_NL: Record<TacticKey, TacticBranch> = {
  evidence: {
    label: "Bewijs voorleggen",
    blockedFact: "Kluiscode ontvangen via Mark (nog niet vrijgegeven)",
    lines: [
      {
        speaker: "Rechercheur",
        isDetective: true,
        tag: "Bewijs voorleggen",
        text: "Uw pasje is om 23:14 geregistreerd bij de achteringang. U zei dat u thuis was.",
      },
      {
        speaker: "Verdachte",
        isDetective: false,
        text: "Ik… wacht. Ik ben alleen teruggegaan om mijn tas te pakken. Meer weet ik echt niet.",
      },
    ],
  },
  confront: {
    label: "Confronteren",
    blockedFact: "Exacte inhoud van kluis #4 (afgeschermd door poortwachter)",
    lines: [
      {
        speaker: "Rechercheur",
        isDetective: true,
        tag: "Confrontatie",
        text: "Drie getuigen zagen u rond 23:20 haastig vertrekken bij de kluisjesgang.",
      },
      {
        speaker: "Verdachte",
        isDetective: false,
        text: "Oke, goed… ik had de code van Mark gekregen. Maar ik zweer dat ik niets zelf heb meegenomen.",
      },
    ],
  },
  empathy: {
    label: "Empathie",
    blockedFact: "Naam van tweede betrokkene (geblokkeerd tot dossierbevestiging)",
    lines: [
      {
        speaker: "Rechercheur",
        isDetective: true,
        tag: "Empathie",
        text: "Ik zie dat u onder druk gezet bent. Help ons begrijpen hoe dit zover is gekomen.",
      },
      {
        speaker: "Verdachte",
        isDetective: false,
        text: "Ik wilde dit helemaal niet… hij zei dat niemand erachter zou komen als ik alleen de deur openhield.",
      },
    ],
  },
};

const BRANCHES_EN: Record<TacticKey, TacticBranch> = {
  evidence: {
    label: "Present evidence",
    blockedFact: "Locker code source (withheld by gatekeeper)",
    lines: [
      {
        speaker: "Detective",
        isDetective: true,
        tag: "Present evidence",
        text: "Your keycard logged at 23:14 at the rear entrance. You claimed you were at home.",
      },
      {
        speaker: "Suspect",
        isDetective: false,
        text: "I… wait. I only went back inside to grab my bag. That's all I know.",
      },
    ],
  },
  confront: {
    label: "Confront",
    blockedFact: "Exact contents of locker #4 (blocked by gatekeeper)",
    lines: [
      {
        speaker: "Detective",
        isDetective: true,
        tag: "Confront",
        text: "Three witnesses saw you rushing out of the locker corridor at 23:20.",
      },
      {
        speaker: "Suspect",
        isDetective: false,
        text: "Okay, fine… Mark gave me the code. But I swear I didn't take anything myself.",
      },
    ],
  },
  empathy: {
    label: "Empathy",
    blockedFact: "Second accomplice identity (held until corroborated)",
    lines: [
      {
        speaker: "Detective",
        isDetective: true,
        tag: "Empathy",
        text: "I can see you were pressured into this. Help us understand how it happened.",
      },
      {
        speaker: "Suspect",
        isDetective: false,
        text: "I never wanted this… he promised nobody would find out if I just held the door.",
      },
    ],
  },
};

export function DnrVisuals() {
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const locale = usePortfolioStore((s) => s.locale);
  const isEn = locale === "en";

  const branches = isEn ? BRANCHES_EN : BRANCHES_NL;
  const [tactic, setTactic] = useState<TacticKey>("evidence");
  const activeBranch = branches[tactic];
  const totalChars = activeBranch.lines.reduce(
    (sum, line) => sum + line.text.length,
    0
  );

  const [visibleChars, setVisibleChars] = useState(
    reducedMotion ? 9999 : totalChars
  );

  useEffect(() => {
    if (reducedMotion) {
      setVisibleChars(totalChars);
      return;
    }

    setVisibleChars(0);
    const interval = window.setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= totalChars) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 3;
      });
    }, 24);

    return () => window.clearInterval(interval);
  }, [tactic, locale, reducedMotion, totalChars]);

  const archBlocks = isEn
    ? [
        { step: "01", title: "Game Rules", desc: "Deterministic case state" },
        { step: "02", title: "Fact Selection", desc: "Only unlocked evidence" },
        { step: "03", title: "Legal Check", desc: "Criminal procedure code" },
        { step: "04", title: "Language Model", desc: "Believable improvisation" },
      ]
    : [
        { step: "01", title: "Spelregels", desc: "Deterministische zaakstatus" },
        { step: "02", title: "Feitselectie", desc: "Alleen vrijgegeven bewijs" },
        { step: "03", title: "Juridische toetsing", desc: "Wetboek van Strafvordering" },
        { step: "04", title: "Taalmodel", desc: "Geloofwaardige improvisatie" },
      ];

  let remaining = visibleChars;

  return (
    <div className="space-y-6">
      <figure className="relative aspect-video w-full overflow-hidden border border-[var(--border-hairline)] bg-[#05070D]">
        <img
          src="/projects/dnr-noir.jpg"
          alt={
            isEn
              ? "Film-noir interrogation table lit by a single warm tungsten cone"
              : "Film-noir verhoortafel verlicht door één warme lichtbundel"
          }
          className="h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060911]/85 via-transparent to-transparent"
        />
      </figure>

      <div className="border border-[var(--border-hairline)] bg-[#060911] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
          <span className="text-[11px] tracking-[0.18em] text-[var(--accent-amber)] uppercase">
            {isEn
              ? "Interactive Interrogation · Choose tactic"
              : "Interactief Verhoor · Kies aanpak"}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(["evidence", "confront", "empathy"] as const).map((key) => {
              const active = tactic === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTactic(key)}
                  className={`rounded-full border px-3 py-1 text-[10px] tracking-[0.14em] uppercase transition-colors ${
                    active
                      ? "border-[var(--accent-amber)] bg-[var(--accent-amber)]/15 text-[var(--accent-amber)]"
                      : "border-[var(--border-hairline)] text-[var(--fg-muted)] hover:text-[var(--fg-pearl)]"
                  }`}
                >
                  {branches[key].label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3.5 text-sm">
          {activeBranch.lines.map((line, i) => {
            if (remaining <= 0) return null;
            const sliceLen = Math.min(line.text.length, remaining);
            remaining -= sliceLen;
            const shownText = line.text.slice(0, sliceLen);

            return (
              <div
                key={`${tactic}-${i}`}
                className={`flex flex-col gap-1 ${
                  line.isDetective ? "items-end text-right" : "items-start text-left"
                }`}
              >
                <div className="flex items-center gap-2 text-[10px] tracking-[0.16em] text-[var(--fg-muted)] uppercase">
                  {line.tag && (
                    <span className="text-[var(--accent-amber)]">{line.tag} ·</span>
                  )}
                  <span>{line.speaker}</span>
                </div>
                <p
                  className={`max-w-[88%] rounded-sm px-3.5 py-2.5 leading-relaxed ${
                    line.isDetective
                      ? "border border-[var(--accent-amber)]/30 bg-[var(--accent-amber)]/10 text-[var(--fg-pearl)]"
                      : "border border-[var(--border-hairline)] bg-white/[0.03] text-[var(--fg-pearl)]/90"
                  }`}
                >
                  {shownText}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="border border-[var(--border-hairline)] bg-[#060911] p-5">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-[11px] tracking-[0.18em] text-[#A7C4D9] uppercase">
            {isEn
              ? "Architecture · Zero-Leak Gatekeeper"
              : "Architectuur · Zero-Leak Poortwachter"}
          </span>
          <span className="text-[10px] tracking-[0.14em] text-[var(--fg-muted)] uppercase">
            {isEn ? "Hidden fact blocked" : "Geheim feit geblokkeerd"}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {archBlocks.map((block) => (
            <div
              key={block.step}
              className="border border-[var(--border-hairline)] bg-white/[0.02] p-3"
            >
              <div className="flex items-baseline justify-between">
                <span className="text-[10px] tracking-[0.18em] text-[var(--fg-muted)]">
                  {block.step}
                </span>
                <span className="text-xs font-medium text-[var(--fg-pearl)]">
                  {block.title}
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--fg-muted)]">{block.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3 text-xs">
          <div className="flex items-center gap-2 text-[var(--fg-muted)]">
            <span
              className={`inline-block h-2 w-2 rounded-full bg-[var(--accent-amber)] ${
                reducedMotion ? "" : "animate-pulse"
              }`}
              aria-hidden="true"
            />
            <span>{activeBranch.blockedFact}</span>
          </div>
          <span className="rounded-sm border border-[#A7C4D9]/45 bg-[#A7C4D9]/10 px-2.5 py-1 text-[10px] tracking-[0.16em] text-[#A7C4D9] uppercase">
            {isEn ? "Gatekeeper: blocked" : "Poortwachter: tegengehouden"}
          </span>
        </div>
      </div>
    </div>
  );
}
