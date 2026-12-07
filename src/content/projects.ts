import type { Locale } from "@/store/usePortfolioStore";

export interface Project {
  id: string;
  slug: string;
  title: string;
  oneLiner: string;
  idea: string;
  built: string[];
  role: string;
  tech: string[];
  challenge: string;
  businessTranslation?: string;
  result: string;
  links: {
    label: string;
    href: string;
  }[];
  nodeStyle:
    | "pulse-cloud"
    | "crystalline-dossier"
    | "orbit-lattice"
    | "prism-signal";
  accentTint: string;
  media?: {
    type: "video" | "interactive";
    src?: string;
  };
}

const PROJECTS_NL: Project[] = [
  {
    id: "aethergrid",
    slug: "aethergrid",
    title: "AetherGrid",
    oneLiner:
      "Een webapp die gewone foto's verandert in levende 3D-wolken van licht die op muziek bewegen.",
    idea: "Een foto is plat en stil. AetherGrid geeft hem diepte en beweging: elk beeld wordt een sculptuur van licht die je kunt verkennen en die reageert op muziek.",
    built: [
      "On-device AI-diepteschatting in een web worker (ONNX)",
      "Honderdduizenden GPGPU-deeltjes op 60 fps in Three.js",
      "Realtime audio-reactiviteit: bas-pulsatie, beat-schokgolven en motion trails",
      "Vrije 3D-camera, meerdere visuele presets (zand, solid, bloom, spiegeling) en export naar video of 3D-model",
    ],
    role: "Concept, interactieontwerp en volledige ontwikkeling.",
    tech: [
      "React",
      "TypeScript",
      "Three.js",
      "GPGPU-shaders",
      "ONNX (Web Worker)",
      "Web Audio API",
    ],
    challenge:
      "Honderdduizenden deeltjes vloeiend laten bewegen in de browser, en de overgang van foto naar 3D natuurlijk laten voelen in plaats van abrupt. De AI draait volledig lokaal in de browser, dus foto's verlaten het apparaat van de gebruiker niet.",
    result: "Vloeiende 60 fps deeltjeswolken volledig client-side en privacy-first.",
    links: [
      { label: "Demo", href: "#" },
      { label: "Video", href: "#" },
      { label: "GitHub", href: "#" },
    ],
    nodeStyle: "pulse-cloud",
    accentTint: "#D9A76A",
    media: {
      type: "video",
      src: "/projects/aethergrid.mp4",
    },
  },
  {
    id: "dnr-recherche",
    slug: "dnr-recherche",
    title: "DNR Recherche",
    oneLiner:
      "Een recherchesimulatie waarin je als rechercheur een zaak oplost door verdachten en getuigen te verhoren die door AI gespeeld worden.",
    idea: "Je begint zonder voorkennis, met alleen een zakelijke GMS-melding en een BVH-mutatie. Je bouwt je dossier zelf op met veldwerk en gebruikt je vondsten in verhoren. Aan het eind toetst een debrief je aanpak aan het Wetboek van Strafvordering.",
    built: [
      "Python-backend met strikte scheiding tussen spelregels, feitselectie, juridische toetsing en taalmodel",
      "Een 'zero-leak'-poortwachter zodat de AI nooit verborgen feiten verraadt",
      "60 handgeschreven zaken in een eigen JSON-schema, verdeeld over vijf niveaus",
      "Web-frontend plus een native iOS-app (SwiftUI) met in-app aankopen en spraak",
      "Geautomatiseerde playtests met AI-persona's, inclusief rapporten en metrieken per versie",
    ],
    role: "Concept, game design, schrijven van de zaken, architectuur en ontwikkeling.",
    tech: [
      "Python",
      "LLM's",
      "Prompt Engineering",
      "AI-guardrails",
      "JSON-schema's",
      "SwiftUI",
      "StoreKit",
      "Spraakherkenning",
    ],
    challenge:
      "Een taalmodel laten improviseren als geloofwaardige verdachte zonder dat het vals speelt of feiten weggeeft. De oplossing: de AI bepaalt niet zelf wat waar is — een eigen engine bepaalt welke feiten vrijkomen, en de poortwachter controleert elk antwoord.",
    businessTranslation:
      "Dezelfde technieken gebruik ik om bedrijfs-chatbots betrouwbaar en veilig te maken: geen gelekte informatie, geen verzonnen antwoorden.",
    result: "Live als web- en iOS-ervaring met geautomatiseerde kwaliteitsbewaking.",
    links: [
      { label: "App Store", href: "#" },
      { label: "Webversie", href: "#" },
      { label: "Video", href: "#" },
    ],
    nodeStyle: "crystalline-dossier",
    accentTint: "#A7C4D9",
    media: {
      type: "interactive",
    },
  },
  {
    id: "deckguard",
    slug: "deckguard",
    title: "DeckGuard",
    oneLiner:
      "Een specialistisch e-commerce merk voor TCG-verzendbescherming met de Universal Hybrid Mailer voor graded slabs en toploaders.",
    idea: "Verzamelaars en kaartverkopers lopen bij verzending vaak tegen te dikke pakketten of beschadigde slabs aan. DeckGuard lost dit op met één slim ontworpen hybride verpakking die voldoet aan de PostNL-brievenbusnorm (<32 mm).",
    built: [
      "Merkpositionering, productpagina's en conversiegerichte webshop op deckguard.nl",
      "Visuele maat- en compatibiliteitsstructuur voor PSA-, BGS- en CGC-slabs plus toploaders",
      "Heldere B2C- en B2B-staffelopbouw voor zowel losse verzamelaars als kaartwinkels",
      "Geoptimaliseerde checkout- en verzendinformatie rondom brievenbuspakje (<32 mm)",
    ],
    role: "Concept, merkstrategie, e-commerce ontwerp en bouw.",
    tech: [
      "Next.js",
      "TypeScript",
      "E-commerce UX",
      "Conversie-optimalisatie",
      "SEO",
    ],
    challenge:
      "Een fysiek verpakkingsproduct online direct tastbaar maken zodat zowel incidentele verkopers als grote TCG-stores meteen zien dat hun slabs en toploaders veilig én tegen brievenbustarief verzonden worden.",
    businessTranslation:
      "Hier komt mijn salesachtergrond direct samen met digitaal bouwen: pijnpunten van de klant vertalen naar een propositie en webshop die zichzelf verkoopt.",
    result: "Live merk en webshop op deckguard.nl voor de Europese TCG-markt.",
    links: [{ label: "deckguard.nl", href: "https://deckguard.nl" }],
    nodeStyle: "orbit-lattice",
    accentTint: "#E6C999",
    media: {
      type: "interactive",
    },
  },
  {
    id: "seo-geo-optimizer",
    slug: "seo-geo-optimizer",
    title: "SEO / GEO Skill Optimizer",
    oneLiner:
      "Een gratis AI-gestuurde SEO- én GEO-skill en optimizer waarmee sites vindbaar en citeerbaar worden in zowel Google als AI-zoekmachines.",
    idea: "Zoeken verschuift van blauwe linkjes naar directe antwoorden in ChatGPT, Perplexity en Google AI Overviews. Traditionele SEO alleen is niet meer genoeg: content moet ook Generative Engine Optimization (GEO) ondersteunen.",
    built: [
      "Gratis herbruikbare AI-skill die pagina's doorlicht op zowel klassieke SEO als GEO-citeerbaarheid",
      "Gestructureerde analyse van entiteiten, directe antwoordblokken, bronvermeldingen en schema.org-markup",
      "Concrete herschrijfvoorstellen zonder vage adviezen, direct toepasbaar op landingspagina's en productteksten",
      "Laagdrempelige workflow zodat ondernemers en builders zelf hun zichtbaarheid kunnen verbeteren",
    ],
    role: "Concept, prompt-architectuur, onderzoek naar GEO-signalen en ontwikkeling.",
    tech: [
      "AI-Skills",
      "Prompt Engineering",
      "GEO (Generative Engine Optimization)",
      "Technical SEO",
      "Schema.org",
      "TypeScript",
    ],
    challenge:
      "AI-zoekmachines belonen heldere feiten, entiteit-relaties en compacte antwoorden in plaats van keyword-stuffing. De kunst was om een gratis tool te maken die dat automatisch herkent en vertaalt naar concrete tekst- en structuurverbeteringen.",
    businessTranslation:
      "Zichtbaarheid in AI-antwoorden wordt het nieuwe organische bereik — wie nu zijn content en structuur op orde brengt, wordt straks als dé autoriteit geciteerd.",
    result: "Gratis beschikbaar als open skill/optimizer voor makers en ondernemers.",
    links: [{ label: "Gratis proberen", href: "#contact" }],
    nodeStyle: "prism-signal",
    accentTint: "#86C5B8",
    media: {
      type: "interactive",
    },
  },
];

const PROJECTS_EN: Project[] = [
  {
    id: "aethergrid",
    slug: "aethergrid",
    title: "AetherGrid",
    oneLiner:
      "A web app that turns ordinary photographs into living 3D clouds of light that move to music.",
    idea: "A photograph is flat and still. AetherGrid gives it depth and motion: every image becomes a luminous 3D sculpture you can explore freely and sync to audio.",
    built: [
      "On-device AI depth estimation inside a Web Worker (ONNX)",
      "Hundreds of thousands of GPGPU particles at 60 fps in Three.js",
      "Real-time audio reactivity: bass pulses, beat shockwaves, and motion trails",
      "Free-fly 3D camera, multiple visual presets (sand, solid, bloom, mirror), and video or 3D model export",
    ],
    role: "Concept, interaction design, and full-stack development.",
    tech: [
      "React",
      "TypeScript",
      "Three.js",
      "GPGPU Shaders",
      "ONNX (Web Worker)",
      "Web Audio API",
    ],
    challenge:
      "Keeping hundreds of thousands of particles fluid in the browser while making the transition from flat photo to 3D feel organic. All AI inference runs locally in the browser, so photos never leave the user's device.",
    result: "Fluid 60 fps particle sculptures, 100% client-side and privacy-first.",
    links: [
      { label: "Demo", href: "#" },
      { label: "Video", href: "#" },
      { label: "GitHub", href: "#" },
    ],
    nodeStyle: "pulse-cloud",
    accentTint: "#D9A76A",
    media: {
      type: "video",
      src: "/projects/aethergrid.mp4",
    },
  },
  {
    id: "dnr-recherche",
    slug: "dnr-recherche",
    title: "DNR Recherche",
    oneLiner:
      "A detective simulation where you solve cases by interrogating AI-driven suspects and witnesses.",
    idea: "You start cold with only a dispatch report. You build your case file through fieldwork and use your evidence in interrogations. At the end, a legal debrief evaluates your investigation against Dutch criminal procedure.",
    built: [
      "Python backend with strict separation between game rules, fact selection, legal validation, and the LLM",
      "A 'zero-leak' gatekeeper ensuring the AI never reveals hidden facts prematurely",
      "60 hand-crafted cases in a custom JSON schema across five difficulty tiers",
      "Web frontend plus native iOS app (SwiftUI) with in-app purchases and voice",
      "Automated playtests with AI personas generating per-version metrics and reports",
    ],
    role: "Concept, game design, case writing, architecture, and development.",
    tech: [
      "Python",
      "LLMs",
      "Prompt Engineering",
      "AI Guardrails",
      "JSON Schemas",
      "SwiftUI",
      "StoreKit",
      "Speech Recognition",
    ],
    challenge:
      "Letting an LLM improvise as a believable suspect without hallucinating or leaking hidden facts. Solution: the AI never decides what is true — a deterministic engine controls fact disclosure and the gatekeeper inspects every reply.",
    businessTranslation:
      "I use these exact same guardrails to make enterprise chatbots reliable and safe: zero leaked data, zero fabricated answers.",
    result: "Live as web and iOS experiences with automated quality playtesting.",
    links: [
      { label: "App Store", href: "#" },
      { label: "Web version", href: "#" },
      { label: "Video", href: "#" },
    ],
    nodeStyle: "crystalline-dossier",
    accentTint: "#A7C4D9",
    media: {
      type: "interactive",
    },
  },
  {
    id: "deckguard",
    slug: "deckguard",
    title: "DeckGuard",
    oneLiner:
      "A specialist e-commerce brand for TCG shipping protection featuring the Universal Hybrid Mailer for graded slabs and toploaders.",
    idea: "Collectors and card sellers constantly run into oversized parcel fees or damaged slabs. DeckGuard solves this with one smart hybrid mailer engineered to fit standard <32 mm letterbox shipping.",
    built: [
      "Brand positioning, product pages, and conversion-focused storefront at deckguard.nl",
      "Clear sizing and compatibility matrix for PSA, BGS, and CGC slabs plus toploaders",
      "Tiered B2C and B2B pricing for individual collectors and card shops alike",
      "Streamlined checkout and shipping flow built around <32 mm letterbox delivery",
    ],
    role: "Concept, brand strategy, e-commerce UX, and development.",
    tech: [
      "Next.js",
      "TypeScript",
      "E-commerce UX",
      "Conversion Optimization",
      "SEO",
    ],
    challenge:
      "Making a physical packaging product immediately tangible online so both casual sellers and high-volume TCG stores see their slabs ship safely at letterbox rates.",
    businessTranslation:
      "This is where my sales background meets digital engineering: turning customer pain points into a clear proposition and storefront that sells itself.",
    result: "Live brand and storefront at deckguard.nl serving the European TCG market.",
    links: [{ label: "deckguard.nl", href: "https://deckguard.nl" }],
    nodeStyle: "orbit-lattice",
    accentTint: "#E6C999",
    media: {
      type: "interactive",
    },
  },
  {
    id: "seo-geo-optimizer",
    slug: "seo-geo-optimizer",
    title: "SEO / GEO Skill Optimizer",
    oneLiner:
      "A free AI-powered SEO & GEO skill and optimizer that helps websites rank in Google and get cited in AI search engines.",
    idea: "Search is shifting from blue links to direct answers in ChatGPT, Perplexity, and Google AI Overviews. Traditional SEO alone is no longer enough — content must also support Generative Engine Optimization (GEO).",
    built: [
      "Free reusable AI skill auditing pages for both classic SEO and GEO citability",
      "Structured analysis of entities, direct answer blocks, citations, and schema.org markup",
      "Concrete rewrite recommendations without fluff, ready to apply to landing pages",
      "Accessible workflow enabling founders and builders to improve visibility themselves",
    ],
    role: "Concept, prompt architecture, GEO signal research, and development.",
    tech: [
      "AI Skills",
      "Prompt Engineering",
      "GEO (Generative Engine Optimization)",
      "Technical SEO",
      "Schema.org",
      "TypeScript",
    ],
    challenge:
      "AI search engines reward clear facts, entity relationships, and concise answers instead of keyword stuffing. The goal was a free tool that detects those gaps automatically and turns them into actionable edits.",
    businessTranslation:
      "Visibility inside AI answers is the new organic reach — teams that structure their authority now will be the sources cited tomorrow.",
    result: "Available free as an open skill/optimizer for builders and founders.",
    links: [{ label: "Try for free", href: "#contact" }],
    nodeStyle: "prism-signal",
    accentTint: "#86C5B8",
    media: {
      type: "interactive",
    },
  },
];

export function getProjects(locale: Locale): Project[] {
  return locale === "en" ? PROJECTS_EN : PROJECTS_NL;
}

export const projects = PROJECTS_NL;
