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

  // One slow warm golden pulse traveling along the monumental kintsugi spine
  float pulsePos = fract(uTime * 0.11 + vSeed);
  float distToPulse = abs(vProgress - pulsePos);
  float pulse = exp(-distToPulse * distToPulse * 140.0) * 0.9;

  // Smooth taper at lead-in and lead-out tails
  float endTaper = smoothstep(0.0, 0.12, vProgress) * smoothstep(1.0, 0.88, vProgress);

  // Depth fade into deep ink background
  float depthFade = smoothstep(16.5, 6.5, vViewDist);

  // Warm kintsugi highlight near hovered/active sculpture
  float distToFocus = distance(vWorldPos, uFocusPos);
  float nearFocus = 1.0 - smoothstep(0.45, 2.2, distToFocus);
  float focusDim = mix(1.0, mix(0.42, 1.35, nearFocus), uHasFocus);

  vec3 pearl = vec3(0.949, 0.937, 0.914);
  vec3 amber = vec3(0.851, 0.655, 0.416);

  vec3 baseColor = mix(pearl * 0.58, amber * 1.12, pulse * 0.8 + nearFocus * uHasFocus * 0.65);
  float alpha = (0.24 + pulse * 0.45 + nearFocus * uHasFocus * 0.22) * endTaper * depthFade * focusDim * uReveal;

  if (alpha < 0.008) discard;
  gl_FragColor = vec4(baseColor, alpha);
}
