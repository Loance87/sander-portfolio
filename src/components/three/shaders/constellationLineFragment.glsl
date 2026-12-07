precision highp float;

uniform float uReveal;
uniform float uTime;

varying float vProgress;
varying float vSeed;

void main() {
  if (uReveal < 0.01) discard;

  // Traveling light pulse along each filament
  float pulsePos = fract(uTime * 0.22 + vSeed);
  float distToPulse = abs(vProgress - pulsePos);
  float pulse = exp(-distToPulse * distToPulse * 95.0) * 0.85;

  // Soft taper at endpoints
  float endTaper = smoothstep(0.0, 0.12, vProgress) * smoothstep(1.0, 0.88, vProgress);

  vec3 pearl = vec3(0.949, 0.937, 0.914);
  vec3 amber = vec3(0.851, 0.655, 0.416);

  vec3 color = mix(pearl * 0.65, amber * 1.35, pulse);
  float alpha = (0.2 + pulse * 0.52) * (0.4 + 0.6 * endTaper) * uReveal;

  if (alpha < 0.01) discard;
  gl_FragColor = vec4(color, alpha);
}
