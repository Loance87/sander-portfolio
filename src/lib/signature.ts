// Pure maths for the signature moments. No imports, so Node can test it directly.

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** 0 outside [0.2, 0.7] of the runway, 1 on the 0.35–0.55 plateau. */
export function transitBoost(s: number): number {
  return smoothstep(0.2, 0.35, s) * (1 - smoothstep(0.55, 0.7, s));
}

/** 0 when the contact section's top is at the viewport bottom, 1 when it reaches 35% height. */
export function finaleProgress(contactTop: number, viewportH: number): number {
  const end = viewportH * 0.35;
  const t = (viewportH - contactTop) / Math.max(viewportH - end, 1);
  return Math.max(0, Math.min(1, t));
}

/** Point i of count on a lying horizon ellipse; r1/r2 in [0,1) add radial and depth jitter. */
export function finalePoint(
  i: number,
  count: number,
  r1: number,
  r2: number
): [number, number, number] {
  const angle = (i / count) * Math.PI * 2;
  const radial = 1 + (r1 - 0.5) * 0.18;
  return [
    Math.cos(angle) * 2.6 * radial,
    -0.35 + Math.sin(angle) * 0.55 * radial,
    -2.0 + (r2 - 0.5) * 0.35,
  ];
}
