precision highp float;

varying vec2 vUv;

uniform sampler2D uPosTex;
uniform sampler2D uVelTex;
uniform sampler2D uHomeTex;
uniform float uDelta;
uniform float uTime;
uniform float uReducedMotion;

void main() {
  vec4 posData = texture2D(uPosTex, vUv);
  vec4 velData = texture2D(uVelTex, vUv);
  vec4 homeData = texture2D(uHomeTex, vUv);

  float mask = homeData.w;
  if (mask < 0.01) {
    gl_FragColor = vec4(homeData.xyz, 0.0);
    return;
  }

  float dt = min(uDelta, 0.05);
  vec3 pos = posData.xyz + velData.xyz * dt;

  // Subtle organic breathing when idle
  if (uReducedMotion < 0.5) {
    float phase = vUv.x * 12.0 + vUv.y * 8.0;
    float breath = sin(uTime * 0.85 + phase) * 0.00055;
    pos.z += breath * (0.4 + mask);
  }

  gl_FragColor = vec4(pos, mask);
}
