precision highp float;

uniform float uReveal;
uniform float uTime;
uniform vec3 uFocusPos;
uniform float uHasFocus;

varying float vProgress;
varying float vSeed;
varying float vViewDist;
varying vec3 vWorldPos;

void main() {
  if (uReveal < 0.01) discard;

  // Refined traveling light pulse along each curved filament
  float pulsePos = fract(uTime * 0.16 + vSeed);
  float distToPulse = abs(vProgress - pulsePos);
  float pulse = exp(-distToPulse * distToPulse * 110.0) * 0.85;

  // Soft taper at endpoints
  float endTaper = smoothstep(0.0, 0.14, vProgress) * smoothstep(1.0, 0.86, vProgress);

  // Depth fade into deep ink background
  float depthFade = smoothstep(16.5, 6.5, vViewDist);

  // Focus highlighting: warm kintsugi gold near hovered/active node, subtle dim elsewhere
  float distToFocus = distance(vWorldPos, uFocusPos);
  float nearFocus = 1.0 - smoothstep(0.5, 2.8, distToFocus);
  float focusDim = mix(1.0, mix(0.32, 1.35, nearFocus), uHasFocus);

  vec3 pearl = vec3(0.949, 0.937, 0.914);
  vec3 amber = vec3(0.851, 0.655, 0.416);

  vec3 baseColor = mix(pearl * 0.52, amber * 1.15, pulse * 0.85 + nearFocus * uHasFocus * 0.55);
  float alpha = (0.14 + pulse * 0.44 + nearFocus * uHasFocus * 0.18) * (0.35 + 0.65 * endTaper) * depthFade * focusDim * uReveal;

  if (alpha < 0.008) discard;
  gl_FragColor = vec4(baseColor, alpha);
}
