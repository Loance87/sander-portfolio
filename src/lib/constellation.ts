export interface ConstellationNode {
  id: string;
  projectId?: string;
  indexLabel?: string;
  label?: string;
  subtitle?: string;
  position: [number, number, number];
  kind: "primary" | "anchor";
  style?: "pulse-cloud" | "crystalline-dossier" | "orbit-lattice" | "prism-signal";
  color: string;
  radius: number;
}

export const CONSTELLATION_NODES: ConstellationNode[] = [
  // 0: Primary Project 1 — AetherGrid
  {
    id: "node-aethergrid",
    projectId: "aethergrid",
    indexLabel: "01",
    label: "AetherGrid",
    subtitle: "Audio · WebGL",
    position: [-1.78, 0.42, -8.5],
    kind: "primary",
    style: "pulse-cloud",
    color: "#D9A76A",
    radius: 0.34,
  },
  // 1: Primary Project 2 — DNR Recherche
  {
    id: "node-dnr",
    projectId: "dnr-recherche",
    indexLabel: "02",
    label: "DNR Recherche",
    subtitle: "AI · Forensics",
    position: [-0.52, -0.26, -9.4],
    kind: "primary",
    style: "crystalline-dossier",
    color: "#9FB9CC",
    radius: 0.32,
  },
  // 2: Primary Project 3 — DeckGuard
  {
    id: "node-deckguard",
    projectId: "deckguard",
    indexLabel: "03",
    label: "DeckGuard",
    subtitle: "Web · SaaS",
    position: [0.66, 0.56, -10.1],
    kind: "primary",
    style: "orbit-lattice",
    color: "#E2C496",
    radius: 0.32,
  },
  // 3..4: Secondary constellation star nodes (used by hero-to-network morph targets)
  {
    id: "star-1",
    position: [-2.85, 1.15, -10.4],
    kind: "anchor",
    color: "#F2EFE9",
    radius: 0.05,
  },
  {
    id: "star-2",
    position: [-2.25, -0.58, -8.4],
    kind: "anchor",
    color: "#D9A76A",
    radius: 0.035,
  },
  // 5: Primary Project 4 — SEO / GEO Skill Optimizer
  {
    id: "node-seo-geo",
    projectId: "seo-geo-optimizer",
    indexLabel: "04",
    label: "SEO / GEO Optimizer",
    subtitle: "SEO · GEO",
    position: [1.82, -0.18, -8.9],
    kind: "primary",
    style: "prism-signal",
    color: "#8DBBB0",
    radius: 0.32,
  },
  {
    id: "star-4",
    position: [0.65, -1.05, -9.8],
    kind: "anchor",
    color: "#A7C4D9",
    radius: 0.032,
  },
  {
    id: "star-5",
    position: [2.75, 0.92, -10.9],
    kind: "anchor",
    color: "#F2EFE9",
    radius: 0.035,
  },
  {
    id: "star-6",
    position: [2.45, -1.15, -8.7],
    kind: "anchor",
    color: "#D9A76A",
    radius: 0.032,
  },
  {
    id: "star-7",
    position: [-1.1, 1.48, -11.7],
    kind: "anchor",
    color: "#A7C4D9",
    radius: 0.03,
  },
  {
    id: "star-8",
    position: [1.35, 1.45, -12.1],
    kind: "anchor",
    color: "#F2EFE9",
    radius: 0.03,
  },
];

export const CONSTELLATION_EDGES: [number, number][] = [
  // Core triangle between primary project nodes
  [0, 2],
  [2, 1],
  [0, 5],
  [5, 1],
  // Left wing filaments
  [0, 3],
  [0, 4],
  [3, 9],
  [9, 2],
  [4, 5],
  // Lower bridge
  [5, 6],
  [6, 1],
  // Right wing filaments
  [1, 7],
  [1, 8],
  [7, 2],
  [7, 10],
  [10, 2],
  [6, 8],
];
