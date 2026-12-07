precision highp float;

attribute float aPhase;
attribute float aSize;
attribute vec3 aColor;

uniform float uTime;
uniform float uReveal;
uniform float uPixelRatio;

varying float vAlpha;
varying vec3 vColor;

void main() {
  vColor = aColor;

  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float dist = max(1.0, -mvPosition.z);
  float twinkle = 0.68 + 0.32 * sin(uTime * 1.15 + aPhase * 6.28318);
  float depthFade = smoothstep(16.5, 6.5, dist);

  gl_PointSize = clamp(aSize * uPixelRatio * (34.0 / dist), 1.5, 22.0);
  vAlpha = uReveal * twinkle * depthFade;
}
