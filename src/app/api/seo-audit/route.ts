import { NextResponse } from "next/server";

interface AuditRequest {
  url?: string;
  locale?: "nl" | "en";
}

interface CategoryResult {
  key: string;
  label: string;
  score: number;
  status: "good" | "warn" | "bad";
  detail: string;
}

function isBlockedHost(hostname: string): boolean {
  const host = hostname.toLowerCase().trim();
  if (
    host === "localhost" ||
    host === "::1" ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.includes(":")
  ) {
    return true;
  }

  // Block private IPv4 ranges
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [, a, b] = ipv4Match.map(Number);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  return false;
}

function normalizeUrl(raw: string): URL | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048) return null;
  const withScheme = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (!parsed.hostname.includes(".") || isBlockedHost(parsed.hostname)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function extractTextFromHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractSchemas(html: string): string[] {
  const types = new Set<string>();
  const regex =
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(match[1]);
      const collect = (node: unknown) => {
        if (!node || typeof node !== "object") return;
        if (Array.isArray(node)) {
          node.forEach(collect);
          return;
        }
        const obj = node as Record<string, unknown>;
        if (typeof obj["@type"] === "string") {
          types.add(obj["@type"]);
        } else if (Array.isArray(obj["@type"])) {
          obj["@type"].forEach((t) => {
            if (typeof t === "string") types.add(t);
          });
        }
        if (Array.isArray(obj["@graph"])) {
          obj["@graph"].forEach(collect);
        }
      };
      collect(parsed);
    } catch {
      // Ignore malformed JSON-LD block
    }
  }
  return Array.from(types);
}

function checkAiRobots(robotsText: string): string[] {
  const bots = ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"];
  const blocked: string[] = [];
  const lines = robotsText.split(/\r?\n/);
  let currentAgents: string[] = [];

  for (const rawLine of lines) {
    const line = rawLine.split("#")[0].trim();
    if (!line) continue;
    const [rawKey, ...rest] = line.split(":");
    const key = rawKey.trim().toLowerCase();
    const val = rest.join(":").trim();

    if (key === "user-agent") {
      currentAgents = [val.toLowerCase()];
    } else if (key === "disallow" && val === "/") {
      for (const bot of bots) {
        if (
          currentAgents.includes(bot.toLowerCase()) ||
          currentAgents.includes("*")
        ) {
          if (!blocked.includes(bot)) blocked.push(bot);
        }
      }
    }
  }
  return blocked;
}

export async function POST(req: Request) {
  let body: AuditRequest;
  try {
    body = (await req.json()) as AuditRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const isEn = body.locale === "en";
  const targetUrl = normalizeUrl(body.url ?? "");

  if (!targetUrl) {
    return NextResponse.json(
      {
        error: isEn
          ? "Please enter a valid public URL (e.g. https://deckguard.nl)."
          : "Vul een geldige publieke URL in (bijv. https://deckguard.nl).",
      },
      { status: 400 }
    );
  }

  try {
    const [pageRes, robotsRes] = await Promise.all([
      fetch(targetUrl.toString(), {
        signal: AbortSignal.timeout(6500),
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; SanderSEOAudit/1.0; +https://sanderdefoer.nl)",
          Accept: "text/html,application/xhtml+xml",
        },
      }),
      fetch(`${targetUrl.origin}/robots.txt`, {
        signal: AbortSignal.timeout(3000),
      }).catch(() => null),
    ]);

    if (!pageRes.ok) {
      return NextResponse.json(
        {
          error: isEn
            ? `Target returned HTTP ${pageRes.status}.`
            : `Doelpagina gaf HTTP ${pageRes.status} terug.`,
        },
        { status: 502 }
      );
    }

    const html = (await pageRes.text()).slice(0, 500_000);
    const robotsText =
      robotsRes && robotsRes.ok ? (await robotsRes.text()).slice(0, 50_000) : "";

    // 1. Technical SEO (25%)
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const titleLen = titleMatch ? titleMatch[1].trim().length : 0;
    const descMatch = html.match(
      /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i
    );
    const descLen = descMatch ? descMatch[1].trim().length : 0;
    const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
    const hasCanonical = /<link[^>]+rel=["']canonical["']/i.test(html);
    const hasLang = /<html[^>]+lang=["'][^"']+["']/i.test(html);
    const hasOg =
      /<meta[^>]+property=["']og:title["']/i.test(html) &&
      /<meta[^>]+property=["']og:description["']/i.test(html);

    let techScore = 0;
    if (titleLen >= 25 && titleLen <= 65) techScore += 25;
    else if (titleLen > 0) techScore += 12;
    if (descLen >= 100 && descLen <= 170) techScore += 25;
    else if (descLen > 0) techScore += 12;
    if (h1Count === 1) techScore += 20;
    else if (h1Count > 1) techScore += 10;
    if (hasCanonical) techScore += 10;
    if (hasLang) techScore += 10;
    if (hasOg) techScore += 10;

    // 2. GEO Citability (25%)
    const bodyText = extractTextFromHtml(html);
    const words = bodyText.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const first30 = words.slice(0, Math.max(30, Math.floor(wordCount * 0.3))).join(" ");
    const numericFacts = (
      first30.match(/\b\d+([.,]\d+)?\s*(%|mm|cm|m|kg|€|\$|x|fps|ms|s|uur|jaar|years|k|m)?\b/gi) ||
      []
    ).length;

    let geoScore = 0;
    if (wordCount >= 300) geoScore += 45;
    else if (wordCount >= 120) geoScore += 28;
    else if (wordCount >= 40) geoScore += 12;
    if (numericFacts >= 4) geoScore += 35;
    else if (numericFacts >= 1) geoScore += 20;
    if (/\b(is|zijn|biedt|betekent|includes|provides|means)\b/i.test(first30)) {
      geoScore += 20;
    }
    geoScore = Math.min(100, geoScore);

    // 3. Structural Readability (20%)
    const subHeadings = (html.match(/<h[23][\s>]/gi) || []).length;
    const listsOrTables = (html.match(/<(ul|ol|table)[\s>]/gi) || []).length;
    const imgs = html.match(/<img\b[^>]*>/gi) || [];
    const imgsWithAlt = imgs.filter((tag) => /\balt=["'][^"']*["']/i.test(tag)).length;
    const altRatio = imgs.length > 0 ? imgsWithAlt / imgs.length : 1;

    let structScore = 0;
    if (subHeadings >= 3) structScore += 40;
    else if (subHeadings >= 1) structScore += 22;
    if (listsOrTables >= 2) structScore += 30;
    else if (listsOrTables >= 1) structScore += 18;
    structScore += Math.round(altRatio * 30);

    // 4. Schema.org (20%)
    const schemas = extractSchemas(html);
    const schemaScore = schemas.length >= 2 ? 100 : schemas.length === 1 ? 75 : 20;

    // 5. AI Crawler Access (10%)
    const blockedBots = robotsText ? checkAiRobots(robotsText) : [];
    const crawlerScore =
      blockedBots.length === 0 ? 100 : Math.max(20, 100 - blockedBots.length * 25);

    const overallScore = Math.round(
      techScore * 0.25 +
        geoScore * 0.25 +
        structScore * 0.2 +
        schemaScore * 0.2 +
        crawlerScore * 0.1
    );

    const toStatus = (s: number): "good" | "warn" | "bad" =>
      s >= 75 ? "good" : s >= 45 ? "warn" : "bad";

    const categories: CategoryResult[] = [
      {
        key: "technical",
        label: isEn ? "Technical SEO (25%)" : "Technische SEO (25%)",
        score: techScore,
        status: toStatus(techScore),
        detail: isEn
          ? `Title ${titleLen}c · Meta ${descLen}c · H1×${h1Count}`
          : `Title ${titleLen}t · Meta ${descLen}t · H1×${h1Count}`,
      },
      {
        key: "citability",
        label: isEn ? "GEO Citability (25%)" : "GEO Citeerbaarheid (25%)",
        score: geoScore,
        status: toStatus(geoScore),
        detail: isEn
          ? `${wordCount} words · ${numericFacts} concrete facts in top 30%`
          : `${wordCount} woorden · ${numericFacts} concrete feiten in top 30%`,
      },
      {
        key: "structure",
        label: isEn ? "Structure (20%)" : "Structuur (20%)",
        score: structScore,
        status: toStatus(structScore),
        detail: isEn
          ? `${subHeadings} H2/H3 · ${listsOrTables} lists/tables`
          : `${subHeadings} H2/H3 · ${listsOrTables} lijsten/tabellen`,
      },
      {
        key: "schema",
        label: "Schema.org (20%)",
        score: schemaScore,
        status: toStatus(schemaScore),
        detail:
          schemas.length > 0
            ? schemas.slice(0, 3).join(", ")
            : isEn
              ? "No JSON-LD detected"
              : "Geen JSON-LD gevonden",
      },
      {
        key: "crawlers",
        label: isEn ? "AI Crawlers (10%)" : "AI-crawlers (10%)",
        score: crawlerScore,
        status: toStatus(crawlerScore),
        detail:
          blockedBots.length === 0
            ? isEn
              ? "GPTBot, ClaudeBot & Perplexity allowed"
              : "GPTBot, ClaudeBot & Perplexity toegestaan"
            : isEn
              ? `Blocked: ${blockedBots.join(", ")}`
              : `Geblokkeerd: ${blockedBots.join(", ")}`,
      },
    ];

    const topFixes: string[] = [];
    if (schemas.length === 0) {
      topFixes.push(
        isEn
          ? "Add JSON-LD Schema.org markup (Organization, Product, or FAQPage) so answer engines can verify entities."
          : "Voeg JSON-LD Schema.org-markup toe (Organization, Product of FAQPage) voor sterke entiteit-herkenning."
      );
    }
    if (descLen < 100 || descLen > 170) {
      topFixes.push(
        isEn
          ? `Adjust meta description length (${descLen} chars) to 120–160 characters for clean SERP snippets.`
          : `Breng de meta description (${descLen} tekens) naar 120–160 tekens voor optimale klikratio.`
      );
    }
    if (numericFacts < 3 || wordCount < 250) {
      topFixes.push(
        isEn
          ? "Front-load a self-contained answer block with concrete numbers in the first 30% of the page."
          : "Plaats een zelfstandig antwoordblok met concrete cijfers of specificaties in de eerste 30% van de pagina."
      );
    }
    if (subHeadings < 2) {
      topFixes.push(
        isEn
          ? "Add clear question-based H2/H3 headings to match how users prompt AI search."
          : "Voeg duidelijke vraaggestuurde H2/H3-koppen toe die aansluiten op hoe mensen AI-zoekmachines gebruiken."
      );
    }
    if (topFixes.length === 0) {
      topFixes.push(
        isEn
          ? "Solid SEO/GEO foundation — keep adding unique first-party benchmarks and brand citations."
          : "Sterke SEO/GEO-basis — blijf unieke praktijkdata en merkvermeldingen toevoegen."
      );
    }

    return NextResponse.json({
      url: targetUrl.toString(),
      overallScore,
      categories,
      schemas,
      topFixes: topFixes.slice(0, 3),
    });
  } catch {
    return NextResponse.json(
      {
        error: isEn
          ? "Could not reach this URL in time (timeout or blocked)."
          : "Kon deze URL niet op tijd bereiken (timeout of geblokkeerd).",
      },
      { status: 504 }
    );
  }
}
