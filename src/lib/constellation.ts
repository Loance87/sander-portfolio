export interface ConstellationNode {
  id: string;
  projectId?: string;
  label?: string;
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
    label: "AetherGrid",
    position: [-1.55, 0.35, -8.8],
    kind: "primary",
    style: "pulse-cloud",
    color: "#D9A76A",
    radius: 0.24,
  },
  // 1: Primary Project 2 — DNR Recherche
  {
    id: "node-dnr",
    projectId: "dnr-recherche",
    label: "DNR Recherche",
    position: [1.65, -0.15, -9.4],
    kind: "primary",
    style: "crystalline-dossier",
    color: "#A7C4D9",
    radius: 0.24,
  },
  // 2: Primary Project 3 — DeckGuard
  {
    id: "node-deckguard",
    projectId: "deckguard",
    label: "DeckGuard",
    position: [0.15, 0.98, -10.6],
    kind: "primary",
    style: "orbit-lattice",
    color: "#E6C999",
    radius: 0.18,
  },
  // 3..10: Secondary constellation star nodes
  {
    id: "star-1",
    position: [-2.85, 1.15, -9.8],
    kind: "anchor",
    color: "#F2EFE9",
    radius: 0.05,
  },
  {
    id: "star-2",
    position: [-2.25, -0.58, -8.5],
    kind: "anchor",
    color: "#D9A76A",
    radius: 0.035,
  },
  // 5: Primary Project 4 — SEO / GEO Skill Optimizer
  {
    id: "node-seo-geo",
    projectId: "seo-geo-optimizer",
    label: "SEO / GEO Optimizer",
    position: [-0.45, -0.58, -8.6],
    kind: "primary",
    style: "prism-signal",
    color: "#86C5B8",
    radius: 0.19,
  },
  {
    id: "star-4",
    position: [0.65, -1.05, -9.6],
    kind: "anchor",
    color: "#A7C4D9",
    radius: 0.032,
  },
  {
    id: "star-5",
    position: [2.75, 0.92, -10.2],
    kind: "anchor",
    color: "#F2EFE9",
    radius: 0.035,
  },
  {
    id: "star-6",
    position: [2.45, -1.15, -8.6],
    kind: "anchor",
    color: "#D9A76A",
    radius: 0.032,
  },
  {
    id: "star-7",
    position: [-1.1, 1.48, -11.2],
    kind: "anchor",
    color: "#A7C4D9",
    radius: 0.03,
  },
  {
    id: "star-8",
    position: [1.35, 1.45, -11.4],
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
