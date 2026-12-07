"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import {
  CONSTELLATION_NODES,
  type ConstellationNode,
} from "@/lib/constellation";
import { scrollState } from "@/lib/scrollState";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import { gallerySound } from "@/lib/sound";
import lineVertexShader from "./shaders/constellationLineVertex.glsl";
import lineFragmentShader from "./shaders/constellationLineFragment.glsl";
import particleVertexShader from "./shaders/constellationParticleVertex.glsl";
import particleFragmentShader from "./shaders/constellationParticleFragment.glsl";

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function useNodeInteraction(node: ConstellationNode) {
  const hoveredProjectId = usePortfolioStore((s) => s.hoveredProjectId);
  const activeProjectId = usePortfolioStore((s) => s.activeProjectId);
  const soundEnabled = usePortfolioStore((s) => s.soundEnabled);
  const setHoveredProjectId = usePortfolioStore((s) => s.setHoveredProjectId);
  const setActiveProjectId = usePortfolioStore((s) => s.setActiveProjectId);
  const setCursor = usePortfolioStore((s) => s.setCursor);

  const isHovered = Boolean(
    node.projectId && hoveredProjectId === node.projectId
  );
  const isActive = Boolean(
    node.projectId && activeProjectId === node.projectId
  );
  const hasOtherHover = Boolean(
    hoveredProjectId && node.projectId && hoveredProjectId !== node.projectId
  );
  const isDimmed = Boolean(activeProjectId && !isActive);

  const onEnter = () => {
    if (!node.projectId || activeProjectId) return;
    if (scrollState.smooth < 0.48) return;
    setHoveredProjectId(node.projectId);
    setCursor("pointer", node.label ?? "");
    gallerySound.playHoverTick(soundEnabled);
  };

  const onLeave = () => {
    if (!node.projectId) return;
    setHoveredProjectId(null);
    setCursor("default", "");
  };

  const onSelect = () => {
    if (!node.projectId || activeProjectId) return;
    if (scrollState.smooth < 0.48) return;
    setHoveredProjectId(null);
    setCursor("default", "");
    setActiveProjectId(node.projectId);
    gallerySound.playToggle(true);
  };

  const onPointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onEnter();
  };

  const onPointerOut = () => {
    onLeave();
  };

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect();
  };

  return {
    isHovered,
    isActive,
    hasOtherHover,
    isDimmed,
    onEnter,
    onLeave,
    onSelect,
    handlers: node.projectId
      ? { onPointerOver, onPointerOut, onClick }
      : {},
  };
}

const TAU = Math.PI * 2;

/** Horizontal ellipse at height y, as line-segment pairs. */
function pushRing(out: number[], rx: number, rz: number, y: number, n = 56) {
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU;
    const a1 = ((i + 1) / n) * TAU;
    out.push(Math.cos(a0) * rx, y, Math.sin(a0) * rz, Math.cos(a1) * rx, y, Math.sin(a1) * rz);
  }
}

/** Circle in the XY plane (faces the camera), as line-segment pairs. */
function pushCircleXY(out: number[], r: number, n = 56) {
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU;
    const a1 = ((i + 1) / n) * TAU;
    out.push(Math.cos(a0) * r, Math.sin(a0) * r, 0, Math.cos(a1) * r, Math.sin(a1) * r, 0);
  }
}

/** Thin amber line glyph per project, drawn as THREE.LineSegments. */
function buildCoreGeometry(
  style: NonNullable<ConstellationNode["style"]>,
  R: number
): { geometry: THREE.BufferGeometry; tilt: [number, number, number] } {
  const v: number[] = [];
  let tilt: [number, number, number];

  if (style === "pulse-cloud") {
    // AetherGrid: a stack of rings whose radii trace a sound pulse
    const pulse = [0.18, 0.42, 0.72, 1, 0.64, 0.86, 0.38, 0.16];
    pulse.forEach((a, i) => {
      const y = (i / (pulse.length - 1) - 0.5) * R * 1.25;
      pushRing(v, R * 0.6 * a, R * 0.6 * a, y);
    });
    tilt = [0.32, 0.2, 0.12];
  } else if (style === "crystalline-dossier") {
    // DNR Recherche: hexagonal crystal (bipyramid) with an inner core axis
    const h = R * 0.78;
    const r = R * 0.4;
    const eq: [number, number, number][] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      eq.push([Math.cos(a) * r, h * 0.18, Math.sin(a) * r]);
    }
    eq.forEach((p, i) => {
      const q = eq[(i + 1) % 6];
      v.push(...p, ...q, ...p, 0, h, 0, ...p, 0, -h * 0.82, 0);
    });
    v.push(0, h * 0.55, 0, 0, -h * 0.5, 0);
    tilt = [0.18, 0.35, -0.14];
  } else if (style === "orbit-lattice") {
    // DeckGuard: three stacked slides, the front one carries a check mark
    const w = R * 0.62;
    const hh = R * 0.42;
    for (let k = 0; k < 3; k++) {
      const ox = (k - 1) * R * 0.16;
      const oy = (1 - k) * R * 0.13;
      const oz = (k - 1) * R * 0.26;
      const c = [
        [ox - w, oy - hh], [ox + w, oy - hh], [ox + w, oy + hh], [ox - w, oy + hh],
      ];
      c.forEach((p, i) => {
        const q = c[(i + 1) % 4];
        v.push(p[0], p[1], oz, q[0], q[1], oz);
      });
    }
    const fx = R * 0.16, fy = -R * 0.13, fz = R * 0.26;
    v.push(
      fx - R * 0.2, fy, fz, fx - R * 0.05, fy - R * 0.15, fz,
      fx - R * 0.05, fy - R * 0.15, fz, fx + R * 0.24, fy + R * 0.17, fz
    );
    tilt = [0.25, 0.2, 0.06];
  } else {
    // SEO/GEO: concentric signal rings around a crosshair
    [0.22, 0.48, 0.74].forEach((r) => pushCircleXY(v, R * r));
    const c = R * 0.92;
    const g = R * 0.1;
    v.push(-c, 0, 0, -g, 0, 0, g, 0, 0, c, 0, 0, 0, -c, 0, 0, -g, 0, 0, g, 0, 0, c, 0);
    tilt = [0.22, -0.25, 0.1];
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  return { geometry, tilt };
}

function buildMicroDustGeometry(
  style: NonNullable<ConstellationNode["style"]>,
  radius: number
): THREE.BufferGeometry {
  const count = 1600;
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const sizes = new Float32Array(count);
  const layers = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const t = i / count;
    const r1 = seededRandom(i * 3.1 + 1);
    const r2 = seededRandom(i * 5.7 + 2);
    const r3 = seededRandom(i * 7.3 + 3);

    let x = 0;
    let y = 0;
    let z = 0;
    let layer = t;

    if (style === "pulse-cloud") {
      // Flowing harmonic wave ribbon around torus-knot obsidian core
      const strand = i % 2 === 0 ? 1 : -1;
      const angle = t * Math.PI * 6.0;
      const spread = (r1 - 0.5) * 0.08;
      const r = radius * (0.76 + 0.36 * Math.sin(angle * 0.5));
      x = Math.cos(angle) * r + spread;
      y = Math.sin(angle * 1.5) * r * 0.56 * strand + (r2 - 0.5) * 0.07;
      z = Math.sin(angle * 2.0) * r * 0.44 + (r3 - 0.5) * 0.07;
      layer = 0.25 + 0.75 * Math.abs(Math.sin(angle));
    } else if (style === "crystalline-dossier") {
      // 3 crisp tilted archival rings + subtle vertical dust motes
      if (i < count * 0.84) {
        const ringIdx = i % 3;
        const angle = (i / (count * 0.84)) * Math.PI * 2 * 5 + r1 * 0.08;
        const r = radius * (0.68 + ringIdx * 0.2) + (r2 - 0.5) * 0.02;
        const tiltX = ringIdx === 0 ? 0.52 : ringIdx === 1 ? -0.58 : 0.14;
        const tiltZ = ringIdx === 0 ? 0.28 : ringIdx === 1 ? -0.42 : 0.82;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        x = px * Math.cos(tiltZ) - py * Math.sin(tiltZ);
        const y1 = px * Math.sin(tiltZ) + py * Math.cos(tiltZ);
        y = y1 * Math.cos(tiltX);
        z = y1 * Math.sin(tiltX) + (r3 - 0.5) * 0.02;
        layer = ringIdx / 2;
      } else {
        const angle = r1 * Math.PI * 2;
        const r = radius * (0.18 + r2 * 0.52);
        x = Math.cos(angle) * r;
        y = (r3 - 0.5) * radius * 1.65;
        z = Math.sin(angle) * r;
        layer = 0.85;
      }
    } else if (style === "orbit-lattice") {
      // Precision golden-ratio geodesic veil around architectural disc
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      const yNorm = 1 - (i / (count - 1)) * 2;
      const radAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
      const theta = goldenAngle * i;
      const shell = radius * (i % 4 === 0 ? 0.82 : 1.06) + (r1 - 0.5) * 0.02;
      x = Math.cos(theta) * radAtY * shell;
      y = yNorm * shell * 0.72;
      z = Math.sin(theta) * radAtY * shell;
      layer = i % 4 === 0 ? 0.25 : 0.9;
    } else {
      // prism-signal: Concentric interferometry dust rings
      const ring = i % 4;
      const angle = t * Math.PI * 2 * 6 + r1 * 0.06;
      const r = radius * (0.56 + ring * 0.19) + (r2 - 0.5) * 0.018;
      x = Math.cos(angle) * r;
      z = Math.sin(angle) * r * 0.72;
      y =
        Math.sin(angle * 3.0 + ring * 1.1) * radius * 0.18 +
        (r3 - 0.5) * 0.022;
      layer = ring / 3;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    phases[i] = r1;
    sizes[i] = 0.75 + r2 * 0.95;
    layers[i] = layer;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute("aLayer", new THREE.BufferAttribute(layers, 1));
  return geo;
}

function AtmosphericHalo({
  radius,
  accentColor,
  hoverRef,
  revealRef,
  opacityRef,
}: {
  radius: number;
  accentColor: THREE.Color;
  hoverRef: React.MutableRefObject<number>;
  revealRef: React.MutableRefObject<number>;
  opacityRef: React.MutableRefObject<number>;
}) {
  const { camera } = useThree();
  const meshRef = useRef<THREE.Mesh>(null);

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(radius * 4.4, radius * 4.4);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: accentColor.clone() },
        uOpacity: { value: 0.09 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          vec2 c = vUv - 0.5;
          float d = length(c) * 2.0;
          if (d > 1.0) discard;
          float glow = exp(-d * d * 4.5) * (1.0 - smoothstep(0.6, 1.0, d));
          gl_FragColor = vec4(uColor, glow * uOpacity);
        }
      `,
    });
    return { geometry: geo, material: mat };
  }, [radius, accentColor]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(() => {
    if (!meshRef.current) return;
    meshRef.current.quaternion.copy(camera.quaternion);
    const baseOp = THREE.MathUtils.lerp(0.09, 0.18, hoverRef.current);
    material.uniforms.uOpacity.value =
      baseOp * revealRef.current * opacityRef.current;
  });

  return (
    <mesh
      ref={meshRef}
      position={[0, 0, -0.18]}
      geometry={geometry}
      material={material}
    />
  );
}

function ProjectSculptureNode({
  node,
  revealRef,
  reducedMotion,
  isMobile,
  onHoverPositionChange,
}: {
  node: ConstellationNode;
  revealRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
  onHoverPositionChange: (pos: THREE.Vector3) => void;
}) {
  const { gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const coreMeshRef = useRef<THREE.LineSegments>(null);
  const dustRef = useRef<THREE.Points>(null);
  const labelWrapRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef(0);
  const opacityRef = useRef(1);

  const {
    isHovered,
    isActive,
    hasOtherHover,
    isDimmed,
    onEnter,
    onLeave,
    onSelect,
    handlers,
  } = useNodeInteraction(node);

  const accentColor = useMemo(() => new THREE.Color(node.color), [node.color]);
  const basePos = useMemo(
    () => new THREE.Vector3(...node.position),
    [node.position]
  );

  useEffect(() => {
    if (isHovered || isActive) {
      onHoverPositionChange(basePos);
    }
  }, [isHovered, isActive, basePos, onHoverPositionChange]);

  const { particleGeo, particleMat, coreGeo, coreMat, coreTilt } = useMemo(() => {
    const style = node.style ?? "pulse-cloud";
    const pGeo = buildMicroDustGeometry(style, node.radius);
    const pMat = new THREE.ShaderMaterial({
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uReveal: { value: 0 },
        uHover: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
        uScale: { value: 1 },
        uAccentColor: { value: accentColor },
        uOpacity: { value: 1 },
      },
    });

    const { geometry: cGeo, tilt } = buildCoreGeometry(style, node.radius);
    // Warm the project colour towards amber; >1 so the thin lines catch the bloom.
    const cMat = new THREE.LineBasicMaterial({
      color: accentColor.clone().lerp(new THREE.Color("#D9A76A"), 0.45).multiplyScalar(1.8),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return {
      particleGeo: pGeo,
      particleMat: pMat,
      coreGeo: cGeo,
      coreMat: cMat,
      coreTilt: tilt,
    };
  }, [node.style, node.radius, accentColor, gl]);

  useEffect(() => {
    return () => {
      particleGeo.dispose();
      particleMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
    };
  }, [particleGeo, particleMat, coreGeo, coreMat]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const rev = revealRef.current;

    const targetHover = isHovered || isActive ? 1 : 0;
    hoverRef.current = THREE.MathUtils.damp(
      hoverRef.current,
      targetHover,
      7.0,
      dt
    );

    const targetOpacity = isDimmed ? 0.16 : hasOtherHover ? 0.28 : 1.0;
    opacityRef.current = THREE.MathUtils.damp(
      opacityRef.current,
      targetOpacity,
      6.0,
      dt
    );

    // Subtle hover Z-lift (+0.16) toward camera
    const targetZ = node.position[2] + hoverRef.current * 0.16;
    groupRef.current.position.z = THREE.MathUtils.damp(
      groupRef.current.position.z,
      targetZ,
      6.5,
      dt
    );

    const targetScale =
      rev * (1.0 + hoverRef.current * 0.16) * (isDimmed ? 0.78 : 1.0);
    const nextScale = THREE.MathUtils.damp(
      groupRef.current.scale.x,
      targetScale,
      7.0,
      dt
    );
    groupRef.current.scale.setScalar(nextScale);

    const elapsed = reducedMotion ? 0 : state.clock.elapsedTime;
    particleMat.uniforms.uTime.value = elapsed;
    particleMat.uniforms.uReveal.value = rev;
    particleMat.uniforms.uHover.value = hoverRef.current;
    particleMat.uniforms.uScale.value = nextScale;
    particleMat.uniforms.uOpacity.value = opacityRef.current;

    coreMat.opacity = rev * opacityRef.current * (0.7 + hoverRef.current * 0.3);

    if (!reducedMotion) {
      const spinSpeed = 0.1 + hoverRef.current * 0.22;
      if (coreMeshRef.current) {
        coreMeshRef.current.rotation.y = coreTilt[1] + elapsed * spinSpeed;
        coreMeshRef.current.rotation.x =
          coreTilt[0] + Math.sin(elapsed * 0.35 + node.position[0]) * 0.1;
      }
      if (dustRef.current) {
        dustRef.current.rotation.y = elapsed * (spinSpeed * 0.85);
        dustRef.current.rotation.x =
          Math.sin(elapsed * 0.28 + node.position[0]) * 0.12;
      }
    }

    // Update 3D-projected editorial label directly via DOM ref (zero React re-renders)
    if (labelWrapRef.current) {
      const labelReveal = THREE.MathUtils.smoothstep(
        scrollState.smooth,
        0.66,
        0.88
      );
      // Fully hide labels once the editorial sections take over, so no ghost text sits behind them.
      const editorialDim =
        (1.0 - scrollState.editorialDepth * 0.85) *
        (1.0 - THREE.MathUtils.smoothstep(scrollState.editorialDepth, 0.15, 0.3));
      const finalLabelOpacity =
        isActive || isDimmed
          ? 0
          : labelReveal * editorialDim * (hasOtherHover ? 0.28 : 1.0);

      labelWrapRef.current.style.opacity = String(finalLabelOpacity);
      labelWrapRef.current.style.visibility = finalLabelOpacity < 0.01 ? "hidden" : "visible";
      labelWrapRef.current.style.pointerEvents =
        finalLabelOpacity > 0.15 ? "auto" : "none";
    }
  });

  return (
    <group ref={groupRef} position={node.position} scale={0}>
      {node.projectId && (
        <mesh {...handlers}>
          <sphereGeometry args={[0.52, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      <AtmosphericHalo
        radius={node.radius}
        accentColor={accentColor}
        hoverRef={hoverRef}
        revealRef={revealRef}
        opacityRef={opacityRef}
      />
      <lineSegments
        ref={coreMeshRef}
        rotation={coreTilt}
        geometry={coreGeo}
        material={coreMat}
      />
      <points ref={dustRef} geometry={particleGeo} material={particleMat} />

      {node.projectId && (
        <Html
          position={[0, -node.radius * 1.65, 0]}
          center
          zIndexRange={[10, 0]}
        >
          <div
            ref={labelWrapRef}
            style={{ opacity: 0, pointerEvents: "none" }}
            className="flex flex-col items-center select-none transition-transform duration-300"
          >
            <span
              aria-hidden="true"
              className="mb-1.5 h-3.5 w-px bg-[var(--accent-amber)]/45"
            />
            <button
              type="button"
              onClick={onSelect}
              onMouseEnter={onEnter}
              onMouseLeave={onLeave}
              onFocus={onEnter}
              onBlur={onLeave}
              className="group flex flex-col items-center text-center focus:outline-none"
            >
              <span className="flex items-baseline gap-1.5 whitespace-nowrap">
                {node.indexLabel && (
                  <span className="text-[10px] tracking-[0.18em] text-[var(--accent-amber)]">
                    {node.indexLabel}
                  </span>
                )}
                <span className="font-serif text-sm tracking-[-0.01em] text-[var(--fg-pearl)] transition-colors group-hover:text-[var(--accent-amber)] md:text-[15px]">
                  {node.label}
                </span>
              </span>
              {!isMobile && node.subtitle && (
                <span className="mt-0.5 whitespace-nowrap text-[9px] tracking-[0.2em] text-[var(--fg-muted)] uppercase">
                  {node.subtitle}
                </span>
              )}
            </button>
          </div>
        </Html>
      )}
    </group>
  );
}

export function ConstellationNetwork() {
  const { size, gl } = useThree();
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const activeProjectId = usePortfolioStore((s) => s.activeProjectId);
  const hoveredProjectId = usePortfolioStore((s) => s.hoveredProjectId);

  const revealRef = useRef(0);
  const groupRef = useRef<THREE.Group>(null);
  const dimRef = useRef(1);
  const pointerNdc = useRef(new THREE.Vector2(0, 0));
  const focusPosRef = useRef(new THREE.Vector3());
  const hasFocusSmoothRef = useRef(0);
  const isMobile = size.width < 768;

  const primaryNodes = useMemo(
    () => CONSTELLATION_NODES.filter((n) => n.kind === "primary"),
    []
  );

  useEffect(() => {
    if (isMobile || reducedMotion) return;
    const onPointerMove = (e: PointerEvent) => {
      const rect = gl.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerNdc.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [gl, isMobile, reducedMotion]);

  // One monumental 3D kintsugi spline connecting 01 -> 02 -> 03 -> 04
  const { lineGeo, lineMat } = useMemo(() => {
    const waypoints = [
      new THREE.Vector3(-2.85, 0.12, -9.2),
      ...primaryNodes.map((n) => new THREE.Vector3(...n.position)),
      new THREE.Vector3(2.85, 0.08, -9.6),
    ];

    const curve = new THREE.CatmullRomCurve3(waypoints, false, "catmullrom", 0.55);
    const segments = 180;
    const pts = curve.getPoints(segments);

    const positions = new Float32Array(segments * 2 * 3);
    const progress = new Float32Array(segments * 2);
    const seeds = new Float32Array(segments * 2);

    for (let s = 0; s < segments; s++) {
      const p0 = pts[s];
      const p1 = pts[s + 1];

      positions[s * 6] = p0.x;
      positions[s * 6 + 1] = p0.y;
      positions[s * 6 + 2] = p0.z;
      positions[s * 6 + 3] = p1.x;
      positions[s * 6 + 4] = p1.y;
      positions[s * 6 + 5] = p1.z;

      progress[s * 2] = s / segments;
      progress[s * 2 + 1] = (s + 1) / segments;
      seeds[s * 2] = 0;
      seeds[s * 2 + 1] = 0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aProgress", new THREE.BufferAttribute(progress, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: lineVertexShader,
      fragmentShader: lineFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uReveal: { value: 0 },
        uTime: { value: 0 },
        uFocusPos: { value: new THREE.Vector3() },
        uHasFocus: { value: 0 },
      },
    });

    return { lineGeo: geo, lineMat: mat };
  }, [primaryNodes]);

  useEffect(() => {
    return () => {
      lineGeo.dispose();
      lineMat.dispose();
    };
  }, [lineGeo, lineMat]);

  const handleHoverPositionChange = (pos: THREE.Vector3) => {
    focusPosRef.current.copy(pos);
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const reveal = THREE.MathUtils.smoothstep(scrollState.smooth, 0.42, 0.84);
    const editorialDim = (1.0 - scrollState.editorialDepth * 0.72) * (1.0 - scrollState.finale);

    revealRef.current = reveal * (activeProjectId ? 1.0 : editorialDim);
    dimRef.current = THREE.MathUtils.damp(
      dimRef.current,
      activeProjectId ? 0.16 : editorialDim,
      5.0,
      dt
    );

    const focusedId = activeProjectId ?? hoveredProjectId;
    if (focusedId) {
      const node = primaryNodes.find((n) => n.projectId === focusedId);
      if (node) {
        focusPosRef.current.set(
          node.position[0] * (isMobile ? 0.46 : 1),
          node.position[1] * (isMobile ? 0.88 : 1),
          node.position[2]
        );
      }
    }

    hasFocusSmoothRef.current = THREE.MathUtils.damp(
      hasFocusSmoothRef.current,
      focusedId ? 1 : 0,
      6.0,
      dt
    );

    lineMat.uniforms.uReveal.value = reveal * dimRef.current;
    lineMat.uniforms.uTime.value = reducedMotion ? 0 : state.clock.elapsedTime;
    lineMat.uniforms.uFocusPos.value.copy(focusPosRef.current);
    lineMat.uniforms.uHasFocus.value = hasFocusSmoothRef.current;

    if (groupRef.current) {
      groupRef.current.visible = reveal * editorialDim > 0.01;
      groupRef.current.scale.set(isMobile ? 0.46 : 1, isMobile ? 0.88 : 1, 1);

      if (!isMobile && !reducedMotion && !activeProjectId) {
        const targetRotY = pointerNdc.current.x * 0.035;
        const targetRotX = -pointerNdc.current.y * 0.025;
        groupRef.current.rotation.y = THREE.MathUtils.damp(
          groupRef.current.rotation.y,
          targetRotY,
          3.5,
          dt
        );
        groupRef.current.rotation.x = THREE.MathUtils.damp(
          groupRef.current.rotation.x,
          targetRotX,
          3.5,
          dt
        );
      } else {
        groupRef.current.rotation.y = THREE.MathUtils.damp(
          groupRef.current.rotation.y,
          0,
          4.0,
          dt
        );
        groupRef.current.rotation.x = THREE.MathUtils.damp(
          groupRef.current.rotation.x,
          0,
          4.0,
          dt
        );
      }
    }
  });

  return (
    <group ref={groupRef}>
      <lineSegments
        geometry={lineGeo}
        material={lineMat}
        frustumCulled={false}
      />

      {primaryNodes.map((node) => (
        <ProjectSculptureNode
          key={node.id}
          node={node}
          revealRef={revealRef}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
          onHoverPositionChange={handleHoverPositionChange}
        />
      ))}
    </group>
  );
}
