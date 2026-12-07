import { create } from "zustand";

export type CursorVariant = "default" | "pointer" | "text";
export type QualityTier = "high" | "medium" | "low";
export type Locale = "nl" | "en";
export type ActiveChapter =
  | "hero"
  | "dissolve"
  | "network"
  | "story"
  | "skills"
  | "process"
  | "contact";

interface PortfolioState {
  cursorVariant: CursorVariant;
  cursorLabel: string;
  soundEnabled: boolean;
  heroLoaded: boolean;
  qualityTier: QualityTier;
  reducedMotion: boolean;
  isTabVisible: boolean;
  particleCount: number;
  activeChapter: ActiveChapter;
  hoveredProjectId: string | null;
  activeProjectId: string | null;
  locale: Locale;
  setCursor: (variant: CursorVariant, label?: string) => void;
  toggleSound: () => void;
  setSoundEnabled: (enabled: boolean) => void;
  setHeroLoaded: (loaded: boolean) => void;
  setQualityTier: (tier: QualityTier) => void;
  setReducedMotion: (reduced: boolean) => void;
  setIsTabVisible: (visible: boolean) => void;
  setParticleCount: (count: number) => void;
  setActiveChapter: (chapter: ActiveChapter) => void;
  setHoveredProjectId: (id: string | null) => void;
  setActiveProjectId: (id: string | null) => void;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

export const usePortfolioStore = create<PortfolioState>((set) => ({
  cursorVariant: "default",
  cursorLabel: "",
  soundEnabled: false,
  heroLoaded: false,
  qualityTier: "high",
  reducedMotion: false,
  isTabVisible: true,
  particleCount: 0,
  activeChapter: "hero",
  hoveredProjectId: null,
  activeProjectId: null,
  locale: "nl",
  setCursor: (cursorVariant, cursorLabel = "") =>
    set({ cursorVariant, cursorLabel }),
  toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
  setHeroLoaded: (heroLoaded) => set({ heroLoaded }),
  setQualityTier: (qualityTier) => set({ qualityTier }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setIsTabVisible: (isTabVisible) => set({ isTabVisible }),
  setParticleCount: (particleCount) => set({ particleCount }),
  setActiveChapter: (activeChapter) => set({ activeChapter }),
  setHoveredProjectId: (hoveredProjectId) => set({ hoveredProjectId }),
  setActiveProjectId: (activeProjectId) => set({ activeProjectId }),
  setLocale: (locale) => set({ locale }),
  toggleLocale: () =>
    set((state) => ({ locale: state.locale === "nl" ? "en" : "nl" })),
}));
