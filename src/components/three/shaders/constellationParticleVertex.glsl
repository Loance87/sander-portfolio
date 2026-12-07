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
varying float vPhase;

void main() {
  vLayer = aLayer;
  vPhase = aPhase;

  // Gentle harmonic breathing & orbital drift
  float speed = mix(0.65, 1.25, uHover);
  float t = uTime * speed + aPhase * 6.28318;

  vec3 pos = position;
  float breath = 1.0 + sin(t * 0.9) * 0.035 + uHover * 0.08;
  pos *= breath;

  // Subtle organic micro-drift perpendicular to radius
  pos.x += cos(t * 0.7 + pos.y * 3.0) * 0.012;
  pos.y += sin(t * 0.6 + pos.x * 3.0) * 0.012;
  pos.z += sin(t * 0.8 + pos.x * 2.5) * 0.012;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float dist = max(1.0, -mvPosition.z);
  float pointSize = aSize * uScale * uPixelRatio * (26.0 / dist);
  gl_PointSize = clamp(pointSize * (1.0 + uHover * 0.22), 1.2, 16.0);

  // Depth & reveal fade
  float shimmer = 0.72 + 0.28 * sin(t * 1.4);
  vAlpha = uReveal * shimmer;
}
