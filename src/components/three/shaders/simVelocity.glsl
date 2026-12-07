precision highp float;

varying vec2 vUv;

uniform sampler2D uPosTex;
uniform sampler2D uVelTex;
uniform sampler2D uHomeTex;
uniform sampler2D uTargetTex;
uniform sampler2D uFinaleTex;
uniform float uFinale;
uniform float uFinaleScaleX;
uniform vec3 uMouse3D;
uniform vec2 uMouseVel;
uniform float uHoverActive;
uniform float uDelta;
uniform float uTime;
uniform float uIntroProgress;
uniform float uScrollDissolve;
uniform float uNetworkForm;
uniform float uTransit;
uniform float uReducedMotion;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i + vec2(0.0, 0.0)), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

vec2 curl2D(vec2 p) {
  float e = 0.02;
  float n1 = noise2D(p + vec2(0.0, e));
  float n2 = noise2D(p - vec2(0.0, e));
  float n3 = noise2D(p + vec2(e, 0.0));
  float n4 = noise2D(p - vec2(e, 0.0));
  float dx = (n1 - n2) / (2.0 * e);
  float dy = -(n3 - n4) / (2.0 * e);
  return vec2(dx, dy);
}

void main() {
  vec4 homeData = texture2D(uHomeTex, vUv);
  float mask = homeData.w;

  if (mask < 0.01) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec3 pos = texture2D(uPosTex, vUv).xyz;
  vec3 vel = texture2D(uVelTex, vUv).xyz;
  vec3 homePos = homeData.xyz;
  vec3 targetPos = texture2D(uTargetTex, vUv).xyz;

  vec3 finalePos = texture2D(uFinaleTex, vUv).xyz;
  finalePos.x *= uFinaleScaleX;
  vec3 desiredPos = mix(mix(homePos, targetPos, uNetworkForm), finalePos, uFinale);

  if (uReducedMotion > 0.5) {
    gl_FragColor = vec4((desiredPos - pos) * 8.0, 0.0);
    return;
  }

  float dt = min(uDelta, 0.05);

  // Staggered progressive ribbon dissolve from outer silhouette inward
  float delay = hash12(vUv * 40.0) * 0.16 + clamp(length(homePos.xy) * 0.08, 0.0, 0.14);
  float localDissolve = clamp((uScrollDissolve - delay) / max(1.0 - delay, 0.01), 0.0, 1.0);
  float burst = sin(localDissolve * 3.14159) * (1.0 - uNetworkForm * 0.85);
  float baseSpring = mix(2.2, 6.2, uIntroProgress);
  float springStrength = mix(baseSpring, 1.25, burst * 0.84);
  springStrength = mix(springStrength, 4.4, uNetworkForm);
  springStrength = mix(springStrength, 3.2, uFinale);

  vec3 toDesired = desiredPos - pos;
  vel += toDesired * springStrength * dt;

  // Silky curl-noise ribbons during dissolve
  if (burst > 0.01) {
    vec2 radial = normalize(homePos.xy + vec2(0.001, 0.002));
    vec2 disperseCurl = curl2D(pos.xy * 1.15 + vec2(uTime * 0.22, -uTime * 0.18));
    vel.xy += (radial * 1.9 + disperseCurl * 3.1) * burst * dt;
    vel.z -= (2.3 + hash12(vUv * 50.0) * 2.0) * burst * dt * (1.0 - uTransit * 0.7);
  }

  // Mid-journey: stream toward the network targets as a ribbon along the camera path
  vel += normalize(targetPos - pos + vec3(1e-4)) * uTransit * 1.6 * dt;

  // Gentle ambient drift (stronger in galaxy/network state for subtle starlight flow)
  vec2 flow = curl2D(pos.xy * 1.6 + vec2(uTime * 0.14, -uTime * 0.11));
  float driftAmp = mix(0.045, 0.095, uNetworkForm);
  vel.xy += flow * driftAmp * dt;
  vel.z += (noise2D(pos.xy * 2.1 + uTime * 0.18) - 0.5) * driftAmp * dt;

  // Interactive cursor repulsion & sand/smoke swirl (attenuated as portrait dissolves)
  float heroInteract = 1.0 - smoothstep(0.0, 0.45, uScrollDissolve);
  if (uHoverActive > 0.5 && heroInteract > 0.02) {
    vec2 diff = pos.xy - uMouse3D.xy;
    float dist = length(diff);
    float radius = 0.72;

    if (dist < radius) {
      float falloff = 1.0 - smoothstep(0.0, radius, dist);
      float falloffSq = falloff * falloff;
      vec2 dir = dist > 0.0001 ? diff / dist : vec2(0.0, 1.0);
      vec2 tangent = vec2(-dir.y, dir.x);

      float mouseSpeed = clamp(length(uMouseVel), 0.12, 1.8);
      vec2 swirlNoise = curl2D(pos.xy * 3.8 + uTime * 0.65);

      vel.xy += dir * falloffSq * (3.6 + mouseSpeed * 3.8) * heroInteract * dt;
      vel.xy += tangent * falloffSq * 1.45 * heroInteract * dt;
      vel.xy += swirlNoise * falloff * 1.8 * heroInteract * dt;
      vel.xy += uMouseVel * falloffSq * 0.85 * heroInteract * dt;
      vel.z += (falloffSq * 1.9 + (swirlNoise.x - 0.5) * 1.2) * heroInteract * dt;
    }
  }

  float damping = pow(0.055, dt);
  vel *= damping;

  float maxSpeed = 8.5;
  float speed = length(vel);
  if (speed > maxSpeed) {
    vel = (vel / speed) * maxSpeed;
  }

  gl_FragColor = vec4(vel, speed);
}
