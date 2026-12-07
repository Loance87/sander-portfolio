"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import { scrollState } from "@/lib/scrollState";
import jellyfishVertexShader from "./shaders/jellyfishVertex.glsl";
import jellyfishFragmentShader from "./shaders/jellyfishFragment.glsl";

const JELLY_GRID = {
  high: 160,
  medium: 112,
  low: 72,
} as const;

interface JellyConfig {
  id: string;
  position: [number, number, number];
  scale: number;
  rotZ: number;
  opacity: number;
  phase: number;
  mobileVisible?: boolean;
}

const JELLYFISH_INSTANCES: JellyConfig[] = [
  {
    id: "upper-left",
    position: [-1.55, 0.86, -0.75],
    scale: 0.44,
    rotZ: -0.18,
    opacity: 0.85,
    phase: 0.0,
    mobileVisible: true,
  },
  {
    id: "top-center-left",
    position: [-0.32, 1.08, -1.55],
    scale: 0.28,
    rotZ: 0.14,
    opacity: 0.62,
    phase: 2.1,
    mobileVisible: false,
  },
  {
    id: "far-upper-right",
    position: [2.22, 0.84, -1.15],
    scale: 0.34,
    rotZ: -0.26,
    opacity: 0.72,
    phase: 4.3,
    mobileVisible: true,
  },
  {
    id: "lower-center",
    position: [-0.62, -1.12, -1.35],
    scale: 0.26,
    rotZ: 0.12,
    opacity: 0.58,
    phase: 5.5,
    mobileVisible: false,
  },
];

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function sampleImageData(img: HTMLImageElement, size: number): Uint8ClampedArray {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new Uint8ClampedArray(size * size * 4);
  ctx.drawImage(img, 0, 0, size, size);
  return ctx.getImageData(0, 0, size, size).data;
}

function SingleJellyfish({
  config,
  geometry,
  pointSize,
  reducedMotion,
  pointerNdc,
  hoverActive,
}: {
  config: JellyConfig;
  geometry: THREE.BufferGeometry;
  pointSize: number;
  reducedMotion: boolean;
  pointerNdc: React.MutableRefObject<THREE.Vector2>;
  hoverActive: React.MutableRefObject<number>;
}) {
  const { gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const mouse3D = useRef(new THREE.Vector3());
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const hitPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const hitPoint = useMemo(() => new THREE.Vector3(), []);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: jellyfishVertexShader,
      fragmentShader: jellyfishFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPhaseOffset: { value: config.phase },
        uOpacity: { value: config.opacity },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uPointSize: { value: pointSize },
        uReducedMotion: { value: reducedMotion ? 1 : 0 },
        uMouse3D: { value: new THREE.Vector3() },
        uHoverActive: { value: 0 },
      },
    });
  }, [config.phase, config.opacity, pointSize, reducedMotion]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((state) => {
    if (!groupRef.current) return;

    const t = state.clock.elapsedTime + config.phase;
    const [bx, by, bz] = config.position;
    const scrollFade = THREE.MathUtils.smoothstep(scrollState.smooth, 0.05, 0.34);

    if (!reducedMotion) {
      // Gentle underwater drift + graceful outward exit on scroll
      groupRef.current.position.x =
        bx + Math.sin(t * 0.32) * 0.045 + Math.sign(bx || 1) * scrollFade * 0.65;
      groupRef.current.position.y =
        by + Math.cos(t * 0.42) * 0.055 + scrollFade * 0.35;
      groupRef.current.position.z = bz - scrollFade * 1.8;

      // Subtle 3D parallax with pointer
      const targetRotY = hoverActive.current ? pointerNdc.current.x * 0.16 : 0;
      const targetRotX = hoverActive.current ? -pointerNdc.current.y * 0.1 : 0;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        0.04
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        0.04
      );
      groupRef.current.rotation.z = config.rotZ + Math.sin(t * 0.28) * 0.035;
    } else {
      groupRef.current.position.set(bx, by, bz);
      groupRef.current.rotation.set(0, 0, config.rotZ);
    }

    raycaster.setFromCamera(pointerNdc.current, state.camera);
    hitPlane.setFromNormalAndCoplanarPoint(
      new THREE.Vector3(0, 0, 1),
      groupRef.current.position
    );
    if (raycaster.ray.intersectPlane(hitPlane, hitPoint)) {
      groupRef.current.worldToLocal(hitPoint);
      mouse3D.current.copy(hitPoint);
    }

    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uOpacity.value = config.opacity * (1.0 - scrollFade);
    material.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
    material.uniforms.uPointSize.value = pointSize;
    material.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
    material.uniforms.uMouse3D.value.copy(mouse3D.current);
    material.uniforms.uHoverActive.value = hoverActive.current;
  });

  return (
    <group
      ref={groupRef}
      position={config.position}
      scale={config.scale}
      rotation={[0, 0, config.rotZ]}
    >
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}

export function JellyfishParticles() {
  const { gl, size: viewportSize } = useThree();
  const qualityTier = usePortfolioStore((s) => s.qualityTier);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);

  const gridSize = JELLY_GRID[qualityTier];
  const pointSize = gridSize >= 150 ? 1.75 : gridSize >= 100 ? 2.2 : 2.9;

  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);
  const pointerNdc = useRef(new THREE.Vector2(0, 0));
  const hoverActive = useRef(0);

  useEffect(() => {
    let cancelled = false;
    let builtGeo: THREE.BufferGeometry | null = null;

    async function buildJellyfish() {
      try {
        const [colorImg, depthImg] = await Promise.all([
          loadImage("/hero/jellyfish.jpg"),
          loadImage("/hero/jellyfish-depth.png"),
        ]);
        if (cancelled) return;

        const colorBytes = sampleImageData(colorImg, gridSize);
        const depthBytes = sampleImageData(depthImg, gridSize);

        const posList: number[] = [];
        const colList: number[] = [];
        const uvList: number[] = [];
        const phaseList: number[] = [];

        const scaleXY = 2.65;
        const scaleZ = 0.72;

        for (let y = 0; y < gridSize; y++) {
          for (let x = 0; x < gridSize; x++) {
            const imgY = gridSize - 1 - y;
            const pxIdx = (imgY * gridSize + x) * 4;

            const r = colorBytes[pxIdx] / 255;
            const g = colorBytes[pxIdx + 1] / 255;
            const b = colorBytes[pxIdx + 2] / 255;
            const maxCh = Math.max(r, g, b);

            if (maxCh < 0.055) continue;

            const depth = depthBytes[pxIdx] / 255;
            const u = x / gridSize;
            const v = y / gridSize;

            const jx = (Math.random() - 0.5) * (scaleXY / gridSize) * 0.9;
            const jy = (Math.random() - 0.5) * (scaleXY / gridSize) * 0.9;

            posList.push(
              (u - 0.5) * scaleXY + jx,
              (v - 0.5) * scaleXY + jy,
              (depth - 0.35) * scaleZ
            );
            colList.push(r, g, b);
            uvList.push(u, v);
            phaseList.push(Math.random());
          }
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(posList, 3));
        geo.setAttribute("aColor", new THREE.Float32BufferAttribute(colList, 3));
        geo.setAttribute("aUv", new THREE.Float32BufferAttribute(uvList, 2));
        geo.setAttribute("aPhase", new THREE.Float32BufferAttribute(phaseList, 1));

        builtGeo = geo;
        setGeometry(geo);
      } catch (err) {
        console.error("Failed to load jellyfish particles:", err);
      }
    }

    void buildJellyfish();

    return () => {
      cancelled = true;
      builtGeo?.dispose();
    };
  }, [gridSize]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const rect = gl.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerNdc.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      hoverActive.current = 1;
    };
    const onPointerLeave = () => {
      hoverActive.current = 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [gl]);

  if (!geometry) return null;

  const isDesktop = viewportSize.width >= 768;
  const visibleList = isDesktop
    ? JELLYFISH_INSTANCES
    : JELLYFISH_INSTANCES.filter((j) => j.mobileVisible);

  return (
    <>
      {visibleList.map((cfg) => (
        <SingleJellyfish
          key={cfg.id}
          config={cfg}
          geometry={geometry}
          pointSize={pointSize}
          reducedMotion={reducedMotion}
          pointerNdc={pointerNdc}
          hoverActive={hoverActive}
        />
      ))}
    </>
  );
}
