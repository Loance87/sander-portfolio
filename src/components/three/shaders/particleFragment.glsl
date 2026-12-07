precision highp float;

uniform float uNetworkForm;
uniform float uSceneDim;
uniform float uFinale;

varying vec3 vColor;
varying float vSpeed;
varying float vDepth;
varying float vAlpha;
varying float vKeep;
varying float vTransit;

void main() {
  if (vAlpha < 0.02) discard;

  vec2 cxy = 2.0 * gl_PointCoord - 1.0;
  float r2 = dot(cxy, cxy);
  if (r2 > 1.0) discard;

  float core = smoothstep(0.46, 0.0, r2);
  float halo = exp(-r2 * 5.8) * 0.26;
  float shape = core * 0.84 + halo;

  float luma = dot(vColor, vec3(0.299, 0.587, 0.114));

  // Marble + kintsugi gold in Hero state
  float goldness = clamp((vColor.r - vColor.b) * 2.2, 0.0, 1.0) * smoothstep(0.28, 0.65, vColor.r);

  vec3 pearl = vec3(0.949, 0.937, 0.914);
  vec3 gold = vec3(1.0, 0.72, 0.24);
  vec3 amber = vec3(0.851, 0.655, 0.416);
  vec3 iceBlue = vec3(0.655, 0.769, 0.851);

  vec3 marbleTone = mix(vColor * 0.92, pearl, 0.14 + luma * 0.22);
  vec3 baseTone = mix(marbleTone, gold * 1.25, goldness * 0.85);

  float motionEnergy = clamp(vSpeed * 0.58, 0.0, 1.0);
  vec3 heroColor = mix(baseTone, amber, motionEnergy * 0.72);
  heroColor *= 0.54 + pow(luma, 1.05) * 0.76 + goldness * 0.72 + motionEnergy * 0.58;

  // Starlight palette in Network/Galaxy state (delicate, sparser deep-space stardust)
  vec3 starTint = mix(pearl, amber, goldness * 0.7 + smoothstep(0.55, 0.95, luma) * 0.35);
  starTint = mix(starTint, iceBlue, (1.0 - luma) * 0.28);
  vec3 networkColor = starTint * (0.58 + luma * 0.45);

  vec3 finalColor = mix(heroColor, networkColor, uNetworkForm);

  float swarmKeep = mix(1.0, smoothstep(0.45, 0.58, vKeep), uNetworkForm * (1.0 - uFinale));
  float heroAlpha = shape * vAlpha * (0.22 + pow(luma, 1.0) * 0.56 + goldness * 0.42 + motionEnergy * 0.25);
  float networkAlpha = shape * vAlpha * (0.14 + luma * 0.22) * swarmKeep;
  // Light streaks while the particles travel between portrait and network
  float transitGlow = 1.0 + vTransit * (0.35 + clamp(vSpeed * 0.2, 0.0, 0.9));
  float finaleGlow = 1.0 + uFinale * 1.4;
  float alpha = mix(heroAlpha, networkAlpha, uNetworkForm) * uSceneDim * transitGlow * finaleGlow;

  if (alpha < 0.012) discard;

  gl_FragColor = vec4(finalColor, alpha);
}
