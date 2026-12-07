precision highp float;

uniform vec3 uAccentColor;
uniform float uHover;
uniform float uOpacity;

varying vec3 vNormal;
varying vec3 vViewDir;
varying vec3 vLocalPos;

void main() {
  if (uOpacity < 0.01) discard;

  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewDir);

  // Dark obsidian base with subtle gallery key-light for sculptural volume
  vec3 keyLight = normalize(vec3(0.4, 0.7, 0.6));
  float diffuse = max(dot(N, keyLight), 0.0);
  vec3 obsidian = vec3(0.051, 0.067, 0.102) + vec3(0.055, 0.062, 0.082) * diffuse;

  // Procedural kintsugi gold veins running through the obsidian
  float veinWave = sin(vLocalPos.x * 9.0 + sin(vLocalPos.y * 7.0) * 1.4 + vLocalPos.z * 6.0);
  float vein = smoothstep(0.965, 0.995, abs(veinWave));

  // Crisp Fresnel rim
  float ndotv = max(dot(N, V), 0.0);
  float fresnel = pow(1.0 - ndotv, 3.0);

  vec3 kintsugiGold = vec3(0.851, 0.655, 0.416);
  vec3 rimColor = mix(kintsugiGold, uAccentColor, uHover * 0.85);

  vec3 color = obsidian;
  color = mix(color, kintsugiGold * (0.95 + 0.45 * uHover), vein * (0.72 + 0.28 * uHover));
  color += rimColor * fresnel * (0.52 + 0.68 * uHover);

  gl_FragColor = vec4(color, uOpacity);
}
