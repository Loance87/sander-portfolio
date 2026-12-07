precision highp float;

attribute float aPhase;
attribute float aSize;
attribute float aLayer;

uniform float uTime;
uniform float uReveal;
uniform float uHover;
uniform float uPixelRatio;
uniform float uScale;

varying float vAlpha;
varying float vLayer;

void main() {
  vLayer = aLayer;

  float speed = mix(0.45, 0.9, uHover);
  float t = uTime * speed + aPhase * 6.28318;

  vec3 pos = position;
  float breath = 1.0 + sin(t * 0.85) * 0.028 + uHover * 0.06;
  pos *= breath;

  // Delicate micro-drift
  pos.x += cos(t * 0.65 + pos.y * 2.5) * 0.008;
  pos.y += sin(t * 0.55 + pos.x * 2.5) * 0.008;
  pos.z += sin(t * 0.7 + pos.x * 2.2) * 0.008;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float dist = max(1.0, -mvPosition.z);
  float pointSize = aSize * uScale * uPixelRatio * (6.2 / dist);
  gl_PointSize = clamp(pointSize * (1.0 + uHover * 0.15), 1.0, 3.0);

  float shimmer = 0.76 + 0.24 * sin(t * 1.2);
  vAlpha = uReveal * shimmer;
}
