precision highp float;

uniform vec3 uAccentColor;
uniform float uHover;
uniform float uOpacity;

varying float vAlpha;
varying float vLayer;

void main() {
  if (vAlpha < 0.01 || uOpacity < 0.01) discard;

  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  if (d > 0.5) discard;

  // Ultra-fine pinpoint micro-dust without white blowout
  float dust = exp(-d * d * 14.0);
  float baseAlpha = mix(0.22, 0.48, uHover);

  vec3 ivory = vec3(0.949, 0.937, 0.914);
  vec3 kintsugiGold = vec3(0.851, 0.655, 0.416);

  vec3 restColor = mix(ivory * 0.85, kintsugiGold, vLayer * 0.75);
  vec3 hoverColor = mix(kintsugiGold, uAccentColor, 0.45 + 0.55 * vLayer);
  vec3 color = mix(restColor, hoverColor, uHover);

  float alpha = dust * baseAlpha * vAlpha * uOpacity;
  if (alpha < 0.008) discard;

  gl_FragColor = vec4(color, alpha);
}
