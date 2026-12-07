precision highp float;

uniform float uOpacity;

varying vec3 vColor;
varying float vAlpha;

void main() {
  if (vAlpha < 0.02) discard;

  vec2 cxy = 2.0 * gl_PointCoord - 1.0;
  float r2 = dot(cxy, cxy);
  if (r2 > 1.0) discard;

  float core = smoothstep(0.55, 0.0, r2);
  float halo = exp(-r2 * 3.8) * 0.45;
  float shape = core * 0.74 + halo;

  float luma = dot(vColor, vec3(0.299, 0.587, 0.114));

  // Source photo is cyan; keep its luminance and recolour it warm to match the amber/pearl palette.
  vec3 warmTint = vec3(0.85, 0.65, 0.42);
  vec3 finalColor = mix(vec3(luma), warmTint * (0.25 + luma * 1.3), 0.7) * (0.82 + luma * 0.58);

  float alpha = shape * vAlpha * (0.38 + luma * 0.42) * uOpacity;
  if (alpha < 0.01) discard;

  gl_FragColor = vec4(finalColor, alpha);
}
