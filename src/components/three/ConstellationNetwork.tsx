"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import {
  CONSTELLATION_EDGES,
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
import coreVertexShader from "./shaders/constellationCoreVertex.glsl";
import coreFragmentShader from "./shaders/constellationCoreFragment.glsl";
import starVertexShader from "./shaders/constellationStarVertex.glsl";
import starFragmentShader from "./shaders/constellationStarFragment.glsl";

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

  const onPointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (!node.projectId || activeProjectId) return;
    if (scrollState.smooth < 0.48) return;
    e.stopPropagation();
    setHoveredProjectId(node.projectId);
    setCursor("pointer", node.label ?? "");
    gallerySound.playHoverTick(soundEnabled);
  };

  const onPointerOut = () => {
    if (!node.projectId) return;
    setHoveredProjectId(null);
    setCursor("default", "");
  };

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (!node.projectId || activeProjectId) return;
    if (scrollState.smooth < 0.48) return;
    e.stopPropagation();
    setHoveredProjectId(null);
    setCursor("default", "");
    setActiveProjectId(node.projectId);
    gallerySound.playToggle(true);
  };

  return {
    isHovered,
    isActive,
    hasOtherHover,
    isDimmed,
    handlers: node.projectId
      ? { onPointerOver, onPointerOut, onClick }
      : {},
  };
}

function buildSculptureGeometry(
  style: NonNullable<ConstellationNode["style"]>,
  radius: number
): THREE.BufferGeometry {
  const count =
    style === "pulse-cloud" || style === "crystalline-dossier" ? 380 : 360;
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
      // Flowing twin harmonic Lissajous ribbon cloud
      const strand = i % 2 === 0 ? 1 : -1;
      const angle = t * Math.PI * 4.0;
      const spread = (r1 - 0.5) * 0.09;
      const r = radius * (0.72 + 0.42 * Math.sin(angle * 0.5));
      x = Math.cos(angle) * r + spread;
      y = Math.sin(angle * 1.5) * r * 0.62 * strand + (r2 - 0.5) * 0.08;
      z = Math.sin(angle * 2.0) * r * 0.48 + (r3 - 0.5) * 0.08;
      layer = 0.25 + 0.75 * Math.abs(Math.sin(angle));
    } else if (style === "crystalline-dossier") {
      // 3 tilted concentric archival rings + vertical fine dust motes
      if (i < count * 0.78) {
        const ringIdx = i % 3;
        const angle = (i / (count * 0.78)) * Math.PI * 2 * 3 + r1 * 0.14;
        const r = radius * (0.76 + ringIdx * 0.22) + (r2 - 0.5) * 0.03;
        const tiltX = ringIdx === 0 ? 0.55 : ringIdx === 1 ? -0.62 : 0.12;
        const tiltZ = ringIdx === 0 ? 0.3 : ringIdx === 1 ? -0.45 : 0.85;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        x = px * Math.cos(tiltZ) - py * Math.sin(tiltZ);
        const y1 = px * Math.sin(tiltZ) + py * Math.cos(tiltZ);
        y = y1 * Math.cos(tiltX);
        z = y1 * Math.sin(tiltX) + (r3 - 0.5) * 0.025;
        layer = ringIdx / 2;
      } else {
        // Fine vertical archival dust motes
        const angle = r1 * Math.PI * 2;
        const r = radius * (0.15 + r2 * 0.55);
        x = Math.cos(angle) * r;
        y = (r3 - 0.5) * radius * 1.9;
        z = Math.sin(angle) * r;
        layer = 0.85;
      }
    } else if (style === "orbit-lattice") {
      // Golden-ratio geodesic dome / architectural arc lattice
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      const yNorm = 1 - (i / (count - 1)) * 2;
      const radAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
      const theta = goldenAngle * i;
      const shell = radius * (i % 5 === 0 ? 0.72 : 1.06) + (r1 - 0.5) * 0.025;
      x = Math.cos(theta) * radAtY * shell;
      y = yNorm * shell;
      z = Math.sin(theta) * radAtY * shell;
      layer = i % 5 === 0 ? 0.2 : 0.9;
    } else {
      // prism-signal: Concentric interferometry signal rings with vertical wave modulation
      const ring = i % 4;
      const angle = t * Math.PI * 2 * 4 + r1 * 0.1;
      const r = radius * (0.48 + ring * 0.24) + (r2 - 0.5) * 0.022;
      x = Math.cos(angle) * r;
      z = Math.sin(angle) * r * 0.75;
      y =
        Math.sin(angle * 3.0 + ring * 1.1) * radius * 0.22 +
        (r3 - 0.5) * 0.03;
      layer = ring / 3;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    phases[i] = r1;
    sizes[i] = 0.7 + r2 * 1.15;
    layers[i] = layer;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute("aLayer", new THREE.BufferAttribute(layers, 1));
  return geo;
}

function ArchitecturalReticle({
  radius,
  hoverRef,
  revealRef,
  opacityRef,
  reducedMotion,
}: {
  radius: number;
  hoverRef: React.MutableRefObject<number>;
  revealRef: React.MutableRefObject<number>;
  opacityRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const reticleRef = useRef<THREE.LineSegments>(null);

  const { geometry, material } = useMemo(() => {
    const verts: number[] = [];
    const r = radius * 1.52;
    const arcSpan = (68 * Math.PI) / 180;
    const segsPerArc = 24;

    // Two opposing 68-degree hairline arcs
    const baseAngles = [Math.PI * 0.15, Math.PI * 1.15];
    for (const startAngle of baseAngles) {
      for (let s = 0; s < segsPerArc; s++) {
        const a0 = startAngle + (s / segsPerArc) * arcSpan;
        const a1 = startAngle + ((s + 1) / segsPerArc) * arcSpan;
        verts.push(
          Math.cos(a0) * r,
          Math.sin(a0) * r,
          0,
          Math.cos(a1) * r,
          Math.sin(a1) * r,
          0
        );
      }
    }

    // 4 fine compass tick-marks
    const tickInner = r * 0.9;
    const tickOuter = r * 1.12;
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      verts.push(
        Math.cos(a) * tickInner,
        Math.sin(a) * tickInner,
        0,
        Math.cos(a) * tickOuter,
        Math.sin(a) * tickOuter,
        0
      );
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));

    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color("#9A958C"),
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat };
  }, [radius]);

  const stoneColor = useMemo(() => new THREE.Color("#9A958C"), []);
  const goldColor = useMemo(() => new THREE.Color("#D9A76A"), []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    if (!reticleRef.current) return;
    const h = hoverRef.current;
    const rev = revealRef.current;
    const op = opacityRef.current;

    material.color.lerpColors(stoneColor, goldColor, h);
    material.opacity = THREE.MathUtils.lerp(0.18, 0.72, h) * rev * op;

    const s = 1 + h * 0.12;
    reticleRef.current.scale.setScalar(s);

    if (!reducedMotion) {
      const t = state.clock.elapsedTime;
      reticleRef.current.rotation.z = t * (0.06 + h * 0.18);
      reticleRef.current.rotation.x = Math.sin(t * 0.25) * 0.14;
    }
  });

  return <lineSegments ref={reticleRef} geometry={geometry} material={material} />;
}

function ProjectSculptureNode({
  node,
  revealRef,
  reducedMotion,
  onHoverPositionChange,
}: {
  node: ConstellationNode;
  revealRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  onHoverPositionChange: (pos: THREE.Vector3 | null) => void;
}) {
  const { gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const sculptureRef = useRef<THREE.Points>(null);
  const hoverRef = useRef(0);
  const opacityRef = useRef(1);
  const { isHovered, isActive, hasOtherHover, isDimmed, handlers } =
    useNodeInteraction(node);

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

  const { particleGeo, particleMat, coreGeo, coreMat } = useMemo(() => {
    const pGeo = buildSculptureGeometry(
      node.style ?? "pulse-cloud",
      node.radius
    );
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

    const cGeo = new THREE.SphereGeometry(node.radius * 0.34, 24, 24);
    const cMat = new THREE.ShaderMaterial({
      vertexShader: coreVertexShader,
      fragmentShader: coreFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uAccentColor: { value: accentColor },
        uHover: { value: 0 },
        uOpacity: { value: 1 },
      },
    });

    return {
      particleGeo: pGeo,
      particleMat: pMat,
      coreGeo: cGeo,
      coreMat: cMat,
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

    const targetOpacity = isDimmed ? 0.16 : hasOtherHover ? 0.58 : 1.0;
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
      rev * (1.0 + hoverRef.current * 0.22) * (isDimmed ? 0.76 : 1.0);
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

    coreMat.uniforms.uHover.value = hoverRef.current;
    coreMat.uniforms.uOpacity.value = rev * opacityRef.current;

    if (sculptureRef.current && !reducedMotion) {
      const spinSpeed = 0.14 + hoverRef.current * 0.28;
      sculptureRef.current.rotation.y = elapsed * spinSpeed;
      sculptureRef.current.rotation.x =
        Math.sin(elapsed * 0.35 + node.position[0]) * 0.18;
    }
  });

  return (
    <group ref={groupRef} position={node.position} scale={0}>
      {node.projectId && (
        <mesh {...handlers}>
          <sphereGeometry args={[0.5, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      <mesh geometry={coreGeo} material={coreMat} />
      <points ref={sculptureRef} geometry={particleGeo} material={particleMat} />
      <ArchitecturalReticle
        radius={node.radius}
        hoverRef={hoverRef}
        revealRef={revealRef}
        opacityRef={opacityRef}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

function AnchorStarField({
  revealRef,
  opacityRef,
  reducedMotion,
}: {
  revealRef: React.MutableRefObject<number>;
  opacityRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const { gl } = useThree();

  const { geometry, material } = useMemo(() => {
    const anchorNodes = CONSTELLATION_NODES.filter((n) => n.kind === "anchor");
    const dustCount = 45;
    const total = anchorNodes.length + dustCount;

    const positions = new Float32Array(total * 3);
    const phases = new Float32Array(total);
    const sizes = new Float32Array(total);
    const colors = new Float32Array(total * 3);

    anchorNodes.forEach((node, idx) => {
      positions[idx * 3] = node.position[0];
      positions[idx * 3 + 1] = node.position[1];
      positions[idx * 3 + 2] = node.position[2];
      phases[idx] = seededRandom(idx + 11);
      sizes[idx] = 1.65 + node.radius * 18.0;
      const c = new THREE.Color(node.color);
      colors[idx * 3] = c.r;
      colors[idx * 3 + 1] = c.g;
      colors[idx * 3 + 2] = c.b;
    });

    const dustPalette = [
      new THREE.Color("#F2EFE9"),
      new THREE.Color("#D9A76A"),
      new THREE.Color("#9A958C"),
    ];

    for (let i = 0; i < dustCount; i++) {
      const idx = anchorNodes.length + i;
      const rx = seededRandom(i * 4.3 + 19);
      const ry = seededRandom(i * 6.1 + 29);
      const rz = seededRandom(i * 8.7 + 37);

      positions[idx * 3] = (rx - 0.5) * 6.8;
      positions[idx * 3 + 1] = (ry - 0.5) * 3.8;
      positions[idx * 3 + 2] = -8.0 - rz * 4.6;
      phases[idx] = seededRandom(i * 2.9 + 41);
      sizes[idx] = 0.75 + seededRandom(i * 5.1) * 0.9;

      const c = dustPalette[i % dustPalette.length];
      colors[idx * 3] = c.r;
      colors[idx * 3 + 1] = c.g;
      colors[idx * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.ShaderMaterial({
      vertexShader: starVertexShader,
      fragmentShader: starFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uReveal: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
        uOpacity: { value: 1 },
      },
    });

    return { geometry: geo, material: mat };
  }, [gl]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    material.uniforms.uTime.value = reducedMotion
      ? 0
      : state.clock.elapsedTime;
    material.uniforms.uReveal.value = revealRef.current;
    material.uniforms.uOpacity.value = opacityRef.current;
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}

function CelestialMeridian({
  revealRef,
  opacityRef,
}: {
  revealRef: React.MutableRefObject<number>;
  opacityRef: React.MutableRefObject<number>;
}) {
  const { geometry, material } = useMemo(() => {
    const segments = 96;
    const radius = 3.4;
    const verts: number[] = [];

    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      // Leave subtle architectural gaps along the meridian ring
      if (i % 16 === 0 || i % 16 === 1) continue;
      verts.push(
        Math.cos(a0) * radius,
        Math.sin(a0) * radius * 0.62,
        0,
        Math.cos(a1) * radius,
        Math.sin(a1) * radius * 0.62,
        0
      );
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));

    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color("#9A958C"),
      transparent: true,
      opacity: 0.06,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(() => {
    material.opacity = 0.06 * revealRef.current * opacityRef.current;
  });

  return (
    <lineSegments
      position={[0, 0.12, -10.8]}
      rotation={[0.24, -0.1, 0.08]}
      geometry={geometry}
      material={material}
    />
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

  // Curved 3D Bézier kintsugi filaments
  const { lineGeo, lineMat } = useMemo(() => {
    const segsPerEdge = 28;
    const totalSegments = CONSTELLATION_EDGES.length * segsPerEdge;
    const positions = new Float32Array(totalSegments * 2 * 3);
    const progress = new Float32Array(totalSegments * 2);
    const seeds = new Float32Array(totalSegments * 2);

    const aVec = new THREE.Vector3();
    const bVec = new THREE.Vector3();
    const mid = new THREE.Vector3();
    const dir = new THREE.Vector3();
    const perp = new THREE.Vector3();
    const ctrl = new THREE.Vector3();
    const up = new THREE.Vector3(0, 0, 1);

    let writeIdx = 0;

    CONSTELLATION_EDGES.forEach(([aIdx, bIdx], i) => {
      aVec.set(...CONSTELLATION_NODES[aIdx].position);
      bVec.set(...CONSTELLATION_NODES[bIdx].position);

      mid.addVectors(aVec, bVec).multiplyScalar(0.5);
      dir.subVectors(bVec, aVec);
      const len = dir.length();
      perp.crossVectors(dir.normalize(), up).normalize();

      const bowSign = i % 2 === 0 ? 1 : -1;
      const bowAmount = len * (0.09 + seededRandom(i * 3.7) * 0.08) * bowSign;
      const zBow = 0.16 + seededRandom(i * 5.3) * 0.18;

      ctrl.copy(mid).addScaledVector(perp, bowAmount);
      ctrl.z += zBow * bowSign;

      const curve = new THREE.QuadraticBezierCurve3(
        aVec.clone(),
        ctrl.clone(),
        bVec.clone()
      );
      const pts = curve.getPoints(segsPerEdge);
      const seed = (i * 0.37) % 1;

      for (let s = 0; s < segsPerEdge; s++) {
        const p0 = pts[s];
        const p1 = pts[s + 1];

        positions[writeIdx * 6] = p0.x;
        positions[writeIdx * 6 + 1] = p0.y;
        positions[writeIdx * 6 + 2] = p0.z;
        positions[writeIdx * 6 + 3] = p1.x;
        positions[writeIdx * 6 + 4] = p1.y;
        positions[writeIdx * 6 + 5] = p1.z;

        progress[writeIdx * 2] = s / segsPerEdge;
        progress[writeIdx * 2 + 1] = (s + 1) / segsPerEdge;
        seeds[writeIdx * 2] = seed;
        seeds[writeIdx * 2 + 1] = seed;
        writeIdx++;
      }
    });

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
  }, []);

  useEffect(() => {
    return () => {
      lineGeo.dispose();
      lineMat.dispose();
    };
  }, [lineGeo, lineMat]);

  const handleHoverPositionChange = (pos: THREE.Vector3 | null) => {
    if (pos) {
      focusPosRef.current.copy(pos);
    }
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const reveal = THREE.MathUtils.smoothstep(scrollState.smooth, 0.42, 0.84);
    const editorialDim = 1.0 - scrollState.editorialDepth * 0.72;

    revealRef.current = reveal * (activeProjectId ? 1.0 : editorialDim);
    dimRef.current = THREE.MathUtils.damp(
      dimRef.current,
      activeProjectId ? 0.16 : editorialDim,
      5.0,
      dt
    );

    const focusedId = activeProjectId ?? hoveredProjectId;
    if (focusedId) {
      const node = CONSTELLATION_NODES.find((n) => n.projectId === focusedId);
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
        const targetRotY = pointerNdc.current.x * 0.04;
        const targetRotX = -pointerNdc.current.y * 0.03;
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

  const primaryNodes = useMemo(
    () => CONSTELLATION_NODES.filter((n) => n.kind === "primary"),
    []
  );

  return (
    <group ref={groupRef}>
      <CelestialMeridian revealRef={revealRef} opacityRef={dimRef} />
      <lineSegments
        geometry={lineGeo}
        material={lineMat}
        frustumCulled={false}
      />
      <AnchorStarField
        revealRef={revealRef}
        opacityRef={dimRef}
        reducedMotion={reducedMotion}
      />

      {primaryNodes.map((node) => (
        <ProjectSculptureNode
          key={node.id}
          node={node}
          revealRef={revealRef}
          reducedMotion={reducedMotion}
          onHoverPositionChange={handleHoverPositionChange}
        />
      ))}
    </group>
  );
}
