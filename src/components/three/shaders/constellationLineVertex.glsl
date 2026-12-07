precision highp float;

attribute float aProgress;
attribute float aSeed;

varying float vProgress;
varying float vSeed;

void main() {
  vProgress = aProgress;
  vSeed = aSeed;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
