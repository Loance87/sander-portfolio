precision highp float;

uniform float uOpacity;

varying float vAlpha;
varying vec3 vColor;

void main() {
  if (vAlpha < 0.01 || uOpacity < 0.01) discard;

  vec2 uv = gl_PointCoord - 0.5;
  float r = length(uv);
  if (r > 0.5) discard;

  // Astronomical 4-point optical diffraction cross + soft radial core
  float core = exp(-r * r * 18.0);
  float spikeH = exp(-abs(uv.y) * 28.0) * exp(-abs(uv.x) * 6.5);
  float spikeV = exp(-abs(uv.x) * 28.0) * exp(-abs(uv.y) * 6.5);
  float flare = core * 0.85 + (spikeH + spikeV) * 0.35;

  float alpha = flare * vAlpha * uOpacity;
  if (alpha < 0.01) discard;

  gl_FragColor = vec4(vColor, alpha);
}
