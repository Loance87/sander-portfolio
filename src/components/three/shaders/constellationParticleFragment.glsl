precision highp float;

uniform vec3 uAccentColor;
uniform float uHover;
uniform float uOpacity;

varying float vAlpha;
varying float vLayer;
varying float vPhase;

void main() {
  if (vAlpha < 0.01 || uOpacity < 0.01) discard;

  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  if (d > 0.5) discard;

  // Soft optical halo + crisp pinpoint core matching hero bust
  float halo = exp(-d * d * 12.0);
  float core = smoothstep(0.18, 0.0, d);
  float intensity = halo * 0.72 + core * 0.45;

  vec3 ivory = vec3(0.949, 0.937, 0.914);
  vec3 kintsugiGold = vec3(0.851, 0.655, 0.416);

  // Muted gallery palette at rest, blooming toward project accent on hover/active
  vec3 restColor = mix(ivory, kintsugiGold, vLayer * 0.78);
  vec3 hoverColor = mix(kintsugiGold, uAccentColor, 0.55 + 0.45 * vLayer);
  vec3 color = mix(restColor, hoverColor, uHover);

  float alpha = intensity * vAlpha * uOpacity;
  if (alpha < 0.01) discard;

  gl_FragColor = vec4(color, alpha);
}
