precision highp float;

attribute vec3 aColor;
attribute vec2 aUv;
attribute float aPhase;

uniform float uTime;
uniform float uPhaseOffset;
uniform float uPixelRatio;
uniform float uPointSize;
uniform float uReducedMotion;
uniform vec3 uMouse3D;
uniform float uHoverActive;

varying vec3 vColor;
varying float vAlpha;

void main() {
  vec3 pos = position;

  if (uReducedMotion < 0.5) {
    float t = uTime + uPhaseOffset;
    float bellWeight = smoothstep(0.45, 0.78, aUv.y);
    float tentacleWeight = pow(clamp(1.0 - aUv.y, 0.0, 1.0), 1.55);

    float pulse = sin(t * 1.15 - aUv.y * 3.0) * 0.036 * bellWeight;
    pos.xy += normalize(pos.xy - vec2(0.08, 0.25) + 0.0001) * pulse;

    float waveX = sin(t * 1.1 + aUv.y * 7.5 + aPhase * 6.28) * 0.052 * tentacleWeight;
    float waveZ = cos(t * 0.9 + aUv.x * 6.0 + aPhase * 4.5) * 0.058 * tentacleWeight;
    pos.x += waveX;
    pos.z += waveZ;

    if (uHoverActive > 0.5) {
      vec2 diff = pos.xy - uMouse3D.xy;
      float dist = length(diff);
      float influence = 1.0 - smoothstep(0.0, 1.1, dist);
      pos.xy += (dist > 0.001 ? diff / dist : vec2(0.0, 1.0)) * influence * 0.1;
      pos.z -= influence * 0.08;
    }
  }

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float luma = dot(aColor, vec3(0.299, 0.587, 0.114));
  float sizeScale = 0.85 + luma * 0.65;
  gl_PointSize = clamp(uPointSize * uPixelRatio * sizeScale * (4.2 / max(-mvPosition.z, 1.0)), 1.0, 12.0);

  vColor = aColor;
  vAlpha = smoothstep(0.04, 0.28, max(aColor.r, max(aColor.g, aColor.b)));
}
