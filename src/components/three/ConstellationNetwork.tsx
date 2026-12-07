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

function useNodeInteraction(node: ConstellationNode) {
  const hoveredProjectId = usePortfolioStore((s) => s.hoveredProjectId);
  const activeProjectId = usePortfolioStore((s) => s.activeProjectId);
  const soundEnabled = usePortfolioStore((s) => s.soundEnabled);
  const setHoveredProjectId = usePortfolioStore((s) => s.setHoveredProjectId);
  const setActiveProjectId = usePortfolioStore((s) => s.setActiveProjectId);
  const setCursor = usePortfolioStore((s) => s.setCursor);

  const isHovered = Boolean(node.projectId && hoveredProjectId === node.projectId);
  const isActive = Boolean(node.projectId && activeProjectId === node.projectId);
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
    isDimmed,
    handlers: node.projectId
      ? { onPointerOver, onPointerOut, onClick }
      : {},
  };
}

function PulseCloudNode({
  node,
  revealRef,
  reducedMotion,
}: {
  node: ConstellationNode;
  revealRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Points>(null);
  const { isHovered, isActive, isDimmed, handlers } = useNodeInteraction(node);

  const ringGeo = useMemo(() => {
    const count = 140;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = node.radius * (1.1 + (Math.random() - 0.5) * 0.55);
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.14;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [node.radius]);

  useEffect(() => () => ringGeo.dispose(), [ringGeo]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const rev = revealRef.current;
    const t = state.clock.elapsedTime;
    const beat = reducedMotion ? 1 : 1 + Math.sin(t * 2.1) * 0.08;
    const hoverScale = isHovered || isActive ? 1.24 : isDimmed ? 0.72 : 1;
    const targetScale = rev * beat * hoverScale;
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.14)
    );

    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z = t * (isHovered ? 0.55 : 0.25);
      ringRef.current.rotation.x = Math.sin(t * 0.5) * 0.26;
    }
  });

  const opacityFactor = isDimmed ? 0.18 : 1;

  return (
    <group ref={groupRef} position={node.position} scale={0}>
      {node.projectId && (
        <mesh {...handlers}>
          <sphereGeometry args={[0.48, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      <mesh>
        <sphereGeometry args={[node.radius * 0.22, 20, 20]} />
        <meshBasicMaterial
          color={node.color}
          transparent
          opacity={0.95 * opacityFactor}
          toneMapped={false}
        />
      </mesh>
      <points ref={ringRef} geometry={ringGeo}>
        <pointsMaterial
          color={node.color}
          size={isHovered || isActive ? 0.038 : 0.032}
          transparent
          opacity={0.9 * opacityFactor}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function CrystallineNode({
  node,
  revealRef,
  reducedMotion,
}: {
  node: ConstellationNode;
  revealRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const crystalRef = useRef<THREE.Mesh>(null);
  const { isHovered, isActive, isDimmed, handlers } = useNodeInteraction(node);

  const coneMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color(node.color) },
        uOpacity: { value: 0.14 },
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
          // Soft fade at bottom rim (vUv.y = 0) and gentle taper at apex (vUv.y = 1)
          float fade = smoothstep(0.0, 0.55, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
          gl_FragColor = vec4(uColor, fade * uOpacity);
        }
      `,
    });
  }, [node.color]);

  useEffect(() => () => coneMat.dispose(), [coneMat]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const rev = revealRef.current;
    const hoverScale = isHovered || isActive ? 1.24 : isDimmed ? 0.72 : 1;
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, rev * hoverScale, 0.14)
    );

    coneMat.uniforms.uOpacity.value =
      (isHovered || isActive ? 0.22 : 0.11) * (isDimmed ? 0.18 : 1);

    if (crystalRef.current && !reducedMotion) {
      const t = state.clock.elapsedTime;
      crystalRef.current.rotation.y = t * (isHovered ? 0.68 : 0.35);
      crystalRef.current.rotation.x = Math.sin(t * 0.4) * 0.2;
    }
  });

  const opacityFactor = isDimmed ? 0.18 : 1;

  return (
    <group ref={groupRef} position={node.position} scale={0}>
      {node.projectId && (
        <mesh {...handlers}>
          <sphereGeometry args={[0.48, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      {/* Verhoorlamp volumetric light cone */}
      <mesh position={[0, 0.26, 0]} material={coneMat}>
        <coneGeometry args={[0.42, 0.78, 24, 1, true]} />
      </mesh>
      <mesh ref={crystalRef}>
        <octahedronGeometry args={[node.radius * 0.85, 0]} />
        <meshBasicMaterial
          color={node.color}
          wireframe
          transparent
          opacity={(isHovered || isActive ? 0.95 : 0.78) * opacityFactor}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[node.radius * 0.25, 16, 16]} />
        <meshBasicMaterial
          color={node.color}
          transparent
          opacity={0.95 * opacityFactor}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function OrbitLatticeNode({
  node,
  revealRef,
  reducedMotion,
}: {
  node: ConstellationNode;
  revealRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const { isHovered, isActive, isDimmed, handlers } = useNodeInteraction(node);

  useFrame((state) => {
    if (!groupRef.current) return;
    const hoverScale = isHovered || isActive ? 1.24 : isDimmed ? 0.72 : 1;
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(
        groupRef.current.scale.x,
        revealRef.current * hoverScale,
        0.14
      )
    );
    if (ringRef.current && !reducedMotion) {
      const t = state.clock.elapsedTime;
      ringRef.current.rotation.z = -t * (isHovered ? 0.55 : 0.28);
      ringRef.current.rotation.x = 0.8 + Math.sin(t * 0.45) * 0.25;
    }
  });

  const opacityFactor = isDimmed ? 0.16 : 1;

  return (
    <group ref={groupRef} position={node.position} scale={0}>
      {node.projectId && (
        <mesh {...handlers}>
          <sphereGeometry args={[0.46, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      <mesh>
        <sphereGeometry args={[node.radius * 0.34, 16, 16]} />
        <meshBasicMaterial
          color={node.color}
          transparent
          opacity={0.94 * opacityFactor}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={ringRef}>
        <torusGeometry args={[node.radius * 0.98, 0.01, 8, 48]} />
        <meshBasicMaterial
          color={node.color}
          transparent
          opacity={(isHovered || isActive ? 0.9 : 0.62) * opacityFactor}
        />
      </mesh>
    </group>
  );
}

function PrismSignalNode({
  node,
  revealRef,
  reducedMotion,
}: {
  node: ConstellationNode;
  revealRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const { isHovered, isActive, isDimmed, handlers } = useNodeInteraction(node);

  useFrame((state) => {
    if (!groupRef.current) return;
    const hoverScale = isHovered || isActive ? 1.24 : isDimmed ? 0.72 : 1;
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(
        groupRef.current.scale.x,
        revealRef.current * hoverScale,
        0.14
      )
    );
    if (!reducedMotion) {
      const t = state.clock.elapsedTime;
      if (outerRingRef.current) {
        outerRingRef.current.rotation.z = t * (isHovered ? 0.6 : 0.3);
        outerRingRef.current.rotation.y = Math.cos(t * 0.4) * 0.35;
      }
      if (innerRingRef.current) {
        innerRingRef.current.rotation.x = t * 0.45;
      }
    }
  });

  const opacityFactor = isDimmed ? 0.16 : 1;

  return (
    <group ref={groupRef} position={node.position} scale={0}>
      {node.projectId && (
        <mesh {...handlers}>
          <sphereGeometry args={[0.46, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      <mesh>
        <sphereGeometry args={[node.radius * 0.28, 16, 16]} />
        <meshBasicMaterial
          color={node.color}
          transparent
          opacity={0.95 * opacityFactor}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={innerRingRef}>
        <torusGeometry args={[node.radius * 0.68, 0.008, 8, 40]} />
        <meshBasicMaterial
          color={node.color}
          transparent
          opacity={(isHovered || isActive ? 0.85 : 0.55) * opacityFactor}
        />
      </mesh>
      <mesh ref={outerRingRef}>
        <torusGeometry args={[node.radius * 1.1, 0.007, 8, 48]} />
        <meshBasicMaterial
          color={node.color}
          transparent
          opacity={(isHovered || isActive ? 0.75 : 0.38) * opacityFactor}
        />
      </mesh>
    </group>
  );
}

function AnchorStarNode({
  node,
  index,
  revealRef,
  reducedMotion,
  isDimmed,
}: {
  node: ConstellationNode;
  index: number;
  revealRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  isDimmed: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const rev = revealRef.current;
    const breath = reducedMotion
      ? 1
      : 1 + Math.sin(state.clock.elapsedTime * 1.4 + index * 1.3) * 0.15;
    meshRef.current.scale.setScalar(rev * breath);
  });

  return (
    <mesh ref={meshRef} position={node.position} scale={0}>
      <sphereGeometry args={[node.radius, 12, 12]} />
      <meshBasicMaterial
        color={node.color}
        transparent
        opacity={(node.kind === "primary" ? 0.88 : 0.72) * (isDimmed ? 0.16 : 1)}
        toneMapped={false}
      />
    </mesh>
  );
}

export function ConstellationNetwork() {
  const { size } = useThree();
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const activeProjectId = usePortfolioStore((s) => s.activeProjectId);
  const revealRef = useRef(0);
  const groupRef = useRef<THREE.Group>(null);
  const dimRef = useRef(1);
  const isMobile = size.width < 768;

  const { lineGeo, lineMat } = useMemo(() => {
    const positions = new Float32Array(CONSTELLATION_EDGES.length * 2 * 3);
    const progress = new Float32Array(CONSTELLATION_EDGES.length * 2);
    const seeds = new Float32Array(CONSTELLATION_EDGES.length * 2);

    CONSTELLATION_EDGES.forEach(([aIdx, bIdx], i) => {
      const a = CONSTELLATION_NODES[aIdx].position;
      const b = CONSTELLATION_NODES[bIdx].position;
      const seed = (i * 0.37) % 1;

      positions[i * 6] = a[0];
      positions[i * 6 + 1] = a[1];
      positions[i * 6 + 2] = a[2];
      positions[i * 6 + 3] = b[0];
      positions[i * 6 + 4] = b[1];
      positions[i * 6 + 5] = b[2];

      progress[i * 2] = 0;
      progress[i * 2 + 1] = 1;
      seeds[i * 2] = seed;
      seeds[i * 2 + 1] = seed;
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

  useFrame((state, delta) => {
    const reveal = THREE.MathUtils.smoothstep(scrollState.smooth, 0.42, 0.84);
    const editorialDim = 1.0 - scrollState.editorialDepth * 0.72;
    revealRef.current = reveal * (activeProjectId ? 1.0 : editorialDim);
    dimRef.current = THREE.MathUtils.damp(
      dimRef.current,
      activeProjectId ? 0.16 : editorialDim,
      5.0,
      Math.min(delta, 0.05)
    );
    lineMat.uniforms.uReveal.value = reveal * dimRef.current;
    lineMat.uniforms.uTime.value = state.clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.visible = reveal * editorialDim > 0.01;
      groupRef.current.scale.set(isMobile ? 0.46 : 1, isMobile ? 0.88 : 1, 1);
    }
  });

  const hasFocus = Boolean(activeProjectId);

  return (
    <group ref={groupRef}>
      <lineSegments geometry={lineGeo} material={lineMat} frustumCulled={false} />

      {CONSTELLATION_NODES.map((node, idx) => {
        if (node.style === "pulse-cloud") {
          return (
            <PulseCloudNode
              key={node.id}
              node={node}
              revealRef={revealRef}
              reducedMotion={reducedMotion}
            />
          );
        }
        if (node.style === "crystalline-dossier") {
          return (
            <CrystallineNode
              key={node.id}
              node={node}
              revealRef={revealRef}
              reducedMotion={reducedMotion}
            />
          );
        }
        if (node.style === "orbit-lattice") {
          return (
            <OrbitLatticeNode
              key={node.id}
              node={node}
              revealRef={revealRef}
              reducedMotion={reducedMotion}
            />
          );
        }
        if (node.style === "prism-signal") {
          return (
            <PrismSignalNode
              key={node.id}
              node={node}
              revealRef={revealRef}
              reducedMotion={reducedMotion}
            />
          );
        }
        return (
          <AnchorStarNode
            key={node.id}
            node={node}
            index={idx}
            revealRef={revealRef}
            reducedMotion={reducedMotion}
            isDimmed={hasFocus}
          />
        );
      })}
    </group>
  );
}
