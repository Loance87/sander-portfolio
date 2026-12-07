precision highp float;

uniform vec3 uAccentColor;
uniform float uHover;
uniform float uOpacity;

varying vec3 vNormal;
varying vec3 vViewDir;

void main() {
  if (uOpacity < 0.01) discard;

  float ndotv = abs(dot(normalize(vNormal), normalize(vViewDir)));
  float fresnel = pow(1.0 - ndotv, 2.4);
  float innerGlow = pow(ndotv, 2.2) * 0.42;

  vec3 ivory = vec3(0.949, 0.937, 0.914);
  vec3 kintsugiGold = vec3(0.851, 0.655, 0.416);

  vec3 restColor = mix(ivory, kintsugiGold, 0.55);
  vec3 activeColor = mix(kintsugiGold, uAccentColor, 0.7);
  vec3 color = mix(restColor, activeColor, uHover);

  float alpha = (fresnel * 0.68 + innerGlow) * uOpacity * (0.62 + 0.38 * uHover);
  if (alpha < 0.008) discard;

  gl_FragColor = vec4(color, alpha);
}
