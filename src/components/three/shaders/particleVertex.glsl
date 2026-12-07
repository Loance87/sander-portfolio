precision highp float;

attribute vec2 aRefUv;

uniform sampler2D uPosTex;
uniform sampler2D uVelTex;
uniform sampler2D uHomeTex;
uniform sampler2D uPortraitTex;
uniform sampler2D uDepthTex;
uniform float uPixelRatio;
uniform float uPointSize;
uniform float uTransit;

varying vec3 vColor;
varying float vSpeed;
varying float vDepth;
varying float vAlpha;
varying float vKeep;
varying float vTransit;

void main() {
  vec4 posData = texture2D(uPosTex, aRefUv);
  vec4 velData = texture2D(uVelTex, aRefUv);
  vec4 homeData = texture2D(uHomeTex, aRefUv);

  float mask = homeData.w;
  if (mask < 0.02) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vAlpha = 0.0;
    return;
  }

  vec3 portraitColor = texture2D(uPortraitTex, aRefUv).rgb;
  float depthSample = texture2D(uDepthTex, aRefUv).r;
  float speed = length(velData.xyz);

  vec4 mvPosition = modelViewMatrix * vec4(posData.xyz, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float viewDist = -mvPosition.z;
  // Fade particles gently if they fly too close to the camera lens
  float nearFade = smoothstep(0.65, 2.25, viewDist);

  float depthScale = 1.0 + depthSample * 0.22;
  float speedScale = 1.0 + clamp(speed * 0.18, 0.0, 0.35);
  float perspectiveSize = uPointSize * uPixelRatio * depthScale * speedScale * (3.8 / max(viewDist, 1.9));

  gl_PointSize = clamp(perspectiveSize * (1.0 + uTransit * 0.45), 1.0, 7.5 + uTransit * 1.5);

  vColor = portraitColor;
  vSpeed = speed;
  vDepth = depthSample;
  vAlpha = mask * nearFade;
  vTransit = uTransit;
  vKeep = fract(sin(dot(aRefUv, vec2(12.9898, 78.233))) * 43758.5453);
}
