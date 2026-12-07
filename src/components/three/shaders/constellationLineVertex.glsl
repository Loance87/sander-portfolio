precision highp float;

attribute float aProgress;
attribute float aSeed;

varying float vProgress;
varying float vSeed;
varying float vViewDist;
varying vec3 vWorldPos;

void main() {
  vProgress = aProgress;
  vSeed = aSeed;

  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPos.xyz;

  vec4 mvPos = viewMatrix * worldPos;
  vViewDist = -mvPos.z;

  gl_Position = projectionMatrix * mvPos;
}
