export type NavTarget = "top" | "network" | "story" | "contact";

/**
 * Mutable scroll state shared between Lenis/window scroll and R3F useFrame loops
 * without triggering React re-renders every frame.
 * - raw / smooth: 0..1 across the 3D Hero + Journey runway
 * - editorialDepth: 0..1 as user scrolls past the constellation into Story/Skills/Process/Contact
 * - finale: 0..1 as the contact section rises into view (particles form the closing horizon)
 */
export const scrollState = {
  raw: 0,
  smooth: 0,
  velocity: 0,
  editorialDepth: 0,
  finale: 0,
  scrollToSection: null as ((target: NavTarget) => void) | null,
};

export function getTargetScrollY(target: NavTarget): number {
  if (typeof window === "undefined" || target === "top") return 0;

  if (target === "network") {
    const runway = document.querySelector<HTMLElement>("[data-3d-runway]");
    if (runway) {
      return Math.max(0, runway.offsetHeight - window.innerHeight);
    }
    return 0;
  }

  const id = target === "story" ? "verhaal" : "contact";
  const el = document.getElementById(id);
  if (!el) return 0;
  return Math.max(0, el.getBoundingClientRect().top + window.scrollY - 24);
}
