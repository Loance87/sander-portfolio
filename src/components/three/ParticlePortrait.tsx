"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import { scrollState } from "@/lib/scrollState";
import { CONSTELLATION_NODES } from "@/lib/constellation";
import { finalePoint, transitBoost } from "@/lib/signature";
import simQuadVertex from "./shaders/simQuadVertex.glsl";
import simPositionShader from "./shaders/simPosition.glsl";
import simVelocityShader from "./shaders/simVelocity.glsl";
import particleVertexShader from "./shaders/particleVertex.glsl";
import particleFragmentShader from "./shaders/particleFragment.glsl";

const TIER_SIZE = {
  high: 320, // 102,400 particles
  medium: 224, // 50,176 particles
  low: 144, // 20,736 particles
} as const;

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

function AmbientDust({ reducedMotion }: { reducedMotion: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  const { geometry, material } = useMemo(() => {
    const count = 420;
    const positions = new Float32Array(count * 3);
    const alphas = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 9.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5.8;
      positions[i * 3 + 2] = 1.5 - Math.random() * 14.5;
      alphas[i] = 0.15 + Math.random() * 0.45;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
      vertexShader: /* glsl */ `
        attribute float aAlpha;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          vec3 p = position;
          p.y += sin(uTime * 0.25 + position.x * 1.4) * 0.08;
          p.x += cos(uTime * 0.18 + position.z * 1.2) * 0.06;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(3.2 * uPixelRatio * (3.0 / max(-mv.z, 1.0)), 1.0, 7.0);
          vAlpha = aAlpha;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vAlpha;
        void main() {
          vec2 c = 2.0 * gl_PointCoord - 1.0;
          float r2 = dot(c, c);
          if (r2 > 1.0) discard;
          float a = smoothstep(1.0, 0.0, r2) * vAlpha * 0.45;
          gl_FragColor = vec4(0.851, 0.655, 0.416, a);
        }
      `,
    });

    return { geometry: geo, material: mat };
  }, []);

  useFrame((state) => {
    if (!reducedMotion) {
      material.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}

export function ParticlePortrait() {
  const { gl, size: viewportSize, viewport } = useThree();
  const qualityTier = usePortfolioStore((s) => s.qualityTier);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const setHeroLoaded = usePortfolioStore((s) => s.setHeroLoaded);
  const setParticleCount = usePortfolioStore((s) => s.setParticleCount);

  const simSize = TIER_SIZE[qualityTier];

  const groupRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);

  const mouse3D = useRef(new THREE.Vector3(0, 0, 0));
  const prevMouse3D = useRef(new THREE.Vector3(0, 0, 0));
  const mouseVel = useRef(new THREE.Vector2(0, 0));
  const pointerNdc = useRef(new THREE.Vector2(0, 0));
  const hoverActive = useRef(0);
  const introProgress = useRef(reducedMotion ? 1 : 0);
  const pingPongIndex = useRef(0);
  const simReady = useRef(false);

  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const hitPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const hitPoint = useMemo(() => new THREE.Vector3(), []);

  const gpu = useMemo(() => {
    const webgl = gl.getContext();
    const hasHalfFloat = Boolean(webgl.getExtension("EXT_color_buffer_half_float"));
    const hasFullFloat = Boolean(webgl.getExtension("EXT_color_buffer_float"));
    const texType = hasHalfFloat
      ? THREE.HalfFloatType
      : hasFullFloat
        ? THREE.FloatType
        : THREE.UnsignedByteType;

    const rtOptions: THREE.RenderTargetOptions = {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      format: THREE.RGBAFormat,
      type: texType,
      depthBuffer: false,
      stencilBuffer: false,
    };

    const posA = new THREE.WebGLRenderTarget(simSize, simSize, rtOptions);
    const posB = new THREE.WebGLRenderTarget(simSize, simSize, rtOptions);
    const velA = new THREE.WebGLRenderTarget(simSize, simSize, rtOptions);
    const velB = new THREE.WebGLRenderTarget(simSize, simSize, rtOptions);

    const simScene = new THREE.Scene();
    const simCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeo = new THREE.PlaneGeometry(2, 2);

    const posMat = new THREE.ShaderMaterial({
      vertexShader: simQuadVertex,
      fragmentShader: simPositionShader,
      uniforms: {
        uPosTex: { value: null },
        uVelTex: { value: null },
        uHomeTex: { value: null },
        uDelta: { value: 0.016 },
        uTime: { value: 0 },
        uReducedMotion: { value: reducedMotion ? 1 : 0 },
      },
    });

    const velMat = new THREE.ShaderMaterial({
      vertexShader: simQuadVertex,
      fragmentShader: simVelocityShader,
      uniforms: {
        uPosTex: { value: null },
        uVelTex: { value: null },
        uHomeTex: { value: null },
        uTargetTex: { value: null },
        uMouse3D: { value: new THREE.Vector3() },
        uMouseVel: { value: new THREE.Vector2() },
        uHoverActive: { value: 0 },
        uDelta: { value: 0.016 },
        uTime: { value: 0 },
        uIntroProgress: { value: reducedMotion ? 1 : 0 },
        uScrollDissolve: { value: 0 },
        uNetworkForm: { value: 0 },
        uTransit: { value: 0 },
        uFinaleTex: { value: null },
        uFinale: { value: 0 },
        uFinaleScaleX: { value: 1 },
        uReducedMotion: { value: reducedMotion ? 1 : 0 },
      },
    });

    const quadMesh = new THREE.Mesh(quadGeo, posMat);
    simScene.add(quadMesh);

    const count = simSize * simSize;
    const positions = new Float32Array(count * 3);
    const refUvs = new Float32Array(count * 2);

    for (let y = 0; y < simSize; y++) {
      for (let x = 0; x < simSize; x++) {
        const i = y * simSize + x;
        refUvs[i * 2] = (x + 0.5) / simSize;
        refUvs[i * 2 + 1] = (y + 0.5) / simSize;
      }
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("aRefUv", new THREE.BufferAttribute(refUvs, 2));

    const particleMat = new THREE.ShaderMaterial({
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPosTex: { value: posA.texture },
        uVelTex: { value: velA.texture },
        uHomeTex: { value: null },
        uPortraitTex: { value: null },
        uDepthTex: { value: null },
        uNetworkForm: { value: 0 },
        uSceneDim: { value: 1 },
        uTransit: { value: 0 },
        uFinale: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uPointSize: { value: simSize >= 280 ? 2.05 : simSize >= 200 ? 2.65 : 3.5 },
      },
    });

    return {
      posRT: [posA, posB] as [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget],
      velRT: [velA, velB] as [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget],
      simScene,
      simCamera,
      quadGeo,
      quadMesh,
      posMat,
      velMat,
      particleGeo,
      particleMat,
      homeTex: null as THREE.DataTexture | null,
      targetTex: null as THREE.DataTexture | null,
      finaleTex: null as THREE.DataTexture | null,
      portraitTex: null as THREE.DataTexture | null,
      depthTex: null as THREE.DataTexture | null,
    };
  }, [gl, simSize, reducedMotion]);

  useEffect(() => {
    let cancelled = false;
    simReady.current = false;

    async function initTextures() {
      try {
        const [portraitImg, depthImg] = await Promise.all([
          loadImage("/hero/portrait.jpg"),
          loadImage("/hero/portrait-depth.png"),
        ]);
        if (cancelled) return;

        const portraitBytes = sampleImageData(portraitImg, simSize);
        const depthBytes = sampleImageData(depthImg, simSize);

        const count = simSize * simSize;
        const homeData = new Float32Array(count * 4);
        const targetData = new Float32Array(count * 4);
        const finaleData = new Float32Array(count * 4);
        const initPosData = new Float32Array(count * 4);
        const zeroVelData = new Float32Array(count * 4);

        const scaleXY = 2.75;
        const scaleZ = 0.95;
        let activeCount = 0;

        for (let y = 0; y < simSize; y++) {
          for (let x = 0; x < simSize; x++) {
            const idx = y * simSize + x;
            const imgY = simSize - 1 - y;
            const pxIdx = (imgY * simSize + x) * 4;

            const r = portraitBytes[pxIdx] / 255;
            const g = portraitBytes[pxIdx + 1] / 255;
            const b = portraitBytes[pxIdx + 2] / 255;
            const luma = r * 0.299 + g * 0.587 + b * 0.114;
            const depth = depthBytes[pxIdx] / 255;

            const subjectSignal = Math.max(depth, luma * 0.85);
            const mask = THREE.MathUtils.smoothstep(subjectSignal, 0.045, 0.18);

            const jx = (Math.random() - 0.5) * (scaleXY / simSize) * 0.55;
            const jy = (Math.random() - 0.5) * (scaleXY / simSize) * 0.55;

            const u = x / simSize - 0.5;
            const v = y / simSize - 0.5;

            const hx = u * scaleXY + jx;
            const hy = v * scaleXY + jy;
            const hz = (depth - 0.22) * scaleZ;

            homeData[idx * 4] = hx;
            homeData[idx * 4 + 1] = hy;
            homeData[idx * 4 + 2] = hz;
            homeData[idx * 4 + 3] = mask;

            // Compute 3D Galaxy / Constellation destination for this particle
            const roleRand = Math.random();
            let tx = 0;
            let ty = 0;
            let tz = -9.5;

            if (roleRand < 0.35) {
              // Orbital halo around a constellation node
              const node =
                CONSTELLATION_NODES[
                  Math.floor(Math.random() * CONSTELLATION_NODES.length)
                ];
              const theta = Math.random() * Math.PI * 2;
              const phi = Math.acos(2 * Math.random() - 1);
              const haloR =
                (node.kind === "primary" ? 0.28 : 0.14) +
                Math.pow(Math.random(), 1.6) * (node.kind === "primary" ? 0.65 : 0.35);
              tx = node.position[0] + haloR * Math.sin(phi) * Math.cos(theta);
              ty = node.position[1] + haloR * Math.sin(phi) * Math.sin(theta);
              tz = node.position[2] + haloR * Math.cos(phi) * 0.7;
            } else if (roleRand < 0.8) {
              // Sweeping 3D galaxy spiral / filament around constellation center
              const arm = Math.floor(Math.random() * 3);
              const t = Math.random();
              const angle =
                t * Math.PI * 2.6 + (arm * Math.PI * 2) / 3 + (Math.random() - 0.5) * 0.45;
              const rad = 0.6 + t * 3.8 + (Math.random() - 0.5) * 0.55;
              tx = Math.cos(angle) * rad * 1.15;
              ty = Math.sin(angle) * rad * 0.58 + (Math.random() - 0.5) * 0.65;
              tz = -9.4 + Math.sin(angle * 0.7) * 1.9 + (Math.random() - 0.5) * 1.4;
            } else {
              // Ambient stardust along the camera flight corridor
              tx = (Math.random() - 0.5) * 7.8;
              ty = (Math.random() - 0.5) * 4.6;
              tz = -1.5 - Math.random() * 11.5;
            }

            targetData[idx * 4] = tx;
            targetData[idx * 4 + 1] = ty;
            targetData[idx * 4 + 2] = tz;
            targetData[idx * 4 + 3] = mask;

            // Random angle: only silhouette particles are active, so index order would fill just one arc
            const [fx, fy, fz] = finalePoint(Math.random() * count, count, Math.random(), Math.random());
            finaleData[idx * 4] = fx;
            finaleData[idx * 4 + 1] = fy;
            finaleData[idx * 4 + 2] = fz;
            finaleData[idx * 4 + 3] = mask;

            if (mask > 0.02) activeCount++;

            if (reducedMotion) {
              initPosData[idx * 4] = hx;
              initPosData[idx * 4 + 1] = hy;
              initPosData[idx * 4 + 2] = hz;
              initPosData[idx * 4 + 3] = mask;
            } else {
              const angle = Math.random() * Math.PI * 2;
              const spread = 0.4 + Math.random() * 1.4;
              initPosData[idx * 4] = hx + Math.cos(angle) * spread;
              initPosData[idx * 4 + 1] = hy + Math.sin(angle) * spread;
              initPosData[idx * 4 + 2] = hz + (Math.random() - 0.5) * 1.6;
              initPosData[idx * 4 + 3] = mask;
            }
          }
        }

        const makeFloatTex = (data: Float32Array) => {
          const tex = new THREE.DataTexture(
            data,
            simSize,
            simSize,
            THREE.RGBAFormat,
            THREE.FloatType
          );
          tex.minFilter = THREE.NearestFilter;
          tex.magFilter = THREE.NearestFilter;
          tex.needsUpdate = true;
          return tex;
        };

        const makeColorTex = (bytes: Uint8ClampedArray) => {
          const flipped = new Uint8Array(simSize * simSize * 4);
          for (let y = 0; y < simSize; y++) {
            const srcRow = (simSize - 1 - y) * simSize * 4;
            const dstRow = y * simSize * 4;
            flipped.set(bytes.subarray(srcRow, srcRow + simSize * 4), dstRow);
          }
          const tex = new THREE.DataTexture(
            flipped,
            simSize,
            simSize,
            THREE.RGBAFormat,
            THREE.UnsignedByteType
          );
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.needsUpdate = true;
          return tex;
        };

        const homeTex = makeFloatTex(homeData);
        const targetTex = makeFloatTex(targetData);
        const finaleTex = makeFloatTex(finaleData);
        const initPosTex = makeFloatTex(initPosData);
        const zeroVelTex = makeFloatTex(zeroVelData);
        const portraitTex = makeColorTex(portraitBytes);
        const depthTex = makeColorTex(depthBytes);

        const blitMat = new THREE.ShaderMaterial({
          vertexShader: simQuadVertex,
          fragmentShader: /* glsl */ `
            precision highp float;
            varying vec2 vUv;
            uniform sampler2D uSource;
            void main() {
              gl_FragColor = texture2D(uSource, vUv);
            }
          `,
          uniforms: { uSource: { value: initPosTex } },
        });

        const prevTarget = gl.getRenderTarget();
        gpu.quadMesh.material = blitMat;

        blitMat.uniforms.uSource.value = initPosTex;
        gl.setRenderTarget(gpu.posRT[0]);
        gl.render(gpu.simScene, gpu.simCamera);
        gl.setRenderTarget(gpu.posRT[1]);
        gl.render(gpu.simScene, gpu.simCamera);

        blitMat.uniforms.uSource.value = zeroVelTex;
        gl.setRenderTarget(gpu.velRT[0]);
        gl.render(gpu.simScene, gpu.simCamera);
        gl.setRenderTarget(gpu.velRT[1]);
        gl.render(gpu.simScene, gpu.simCamera);

        gl.setRenderTarget(prevTarget);
        blitMat.dispose();
        initPosTex.dispose();
        zeroVelTex.dispose();

        gpu.homeTex = homeTex;
        gpu.targetTex = targetTex;
        gpu.finaleTex = finaleTex;
        gpu.portraitTex = portraitTex;
        gpu.depthTex = depthTex;

        gpu.posMat.uniforms.uHomeTex.value = homeTex;
        gpu.velMat.uniforms.uHomeTex.value = homeTex;
        gpu.velMat.uniforms.uTargetTex.value = targetTex;
        gpu.velMat.uniforms.uFinaleTex.value = finaleTex;
        gpu.particleMat.uniforms.uHomeTex.value = homeTex;
        gpu.particleMat.uniforms.uPortraitTex.value = portraitTex;
        gpu.particleMat.uniforms.uDepthTex.value = depthTex;

        pingPongIndex.current = 0;
        introProgress.current = reducedMotion ? 1 : 0;
        simReady.current = true;
        setParticleCount(activeCount);
        setHeroLoaded(true);
      } catch (err) {
        console.error("Failed to initialize particle portrait:", err);
      }
    }

    void initTextures();

    return () => {
      cancelled = true;
      gpu.posRT[0].dispose();
      gpu.posRT[1].dispose();
      gpu.velRT[0].dispose();
      gpu.velRT[1].dispose();
      gpu.quadGeo.dispose();
      gpu.posMat.dispose();
      gpu.velMat.dispose();
      gpu.particleGeo.dispose();
      gpu.particleMat.dispose();
      gpu.homeTex?.dispose();
      gpu.targetTex?.dispose();
      gpu.finaleTex?.dispose();
      gpu.portraitTex?.dispose();
      gpu.depthTex?.dispose();
    };
  }, [gl, gpu, simSize, reducedMotion, setHeroLoaded, setParticleCount]);

  useEffect(() => {
    const updatePointer = (clientX: number, clientY: number) => {
      const rect = gl.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerNdc.current.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.current.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      hoverActive.current = 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const onPointerLeave = () => {
      hoverActive.current = 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchstart", onTouchMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onPointerLeave, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchstart", onTouchMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onPointerLeave);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [gl]);

  useFrame((state, delta) => {
    if (!simReady.current || !groupRef.current) return;

    const dt = Math.min(delta, 0.05);
    const isDesktop = viewportSize.width >= 768;

    // Smoothly advance scroll progress in shared state
    if (reducedMotion) {
      scrollState.smooth = scrollState.raw;
    } else {
      scrollState.smooth = THREE.MathUtils.damp(
        scrollState.smooth,
        scrollState.raw,
        4.5,
        dt
      );
    }

    const s = scrollState.smooth;
    const scrollDissolve = THREE.MathUtils.smoothstep(s, 0.04, 0.52);
    const networkForm = THREE.MathUtils.smoothstep(s, 0.36, 0.88);
    const recenterFactor = THREE.MathUtils.smoothstep(s, 0.0, 0.35);
    const transit = reducedMotion ? 0 : transitBoost(s);

    // At scroll=0, bust sits right of center on desktop, and cleanly above text on mobile portrait
    const heroX = isDesktop ? Math.min(viewport.width * 0.16, 0.72) : 0;
    const heroY = isDesktop ? -0.02 : 0.56;
    const heroScale = isDesktop ? 1.0 : 0.72;

    const targetX = THREE.MathUtils.lerp(heroX, 0, recenterFactor);
    const targetY = THREE.MathUtils.lerp(heroY, 0, recenterFactor);
    const targetScaleX = THREE.MathUtils.lerp(heroScale, isDesktop ? 1.0 : 0.52, recenterFactor);
    const targetScaleY = THREE.MathUtils.lerp(heroScale, isDesktop ? 1.0 : 0.88, recenterFactor);

    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetX,
      0.1
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      0.1
    );
    groupRef.current.scale.set(
      THREE.MathUtils.lerp(groupRef.current.scale.x, targetScaleX, 0.1),
      THREE.MathUtils.lerp(groupRef.current.scale.y, targetScaleY, 0.1),
      THREE.MathUtils.lerp(groupRef.current.scale.z, heroScale, 0.1)
    );

    if (!reducedMotion) {
      const parallaxAmp = 1.0 - recenterFactor;
      const targetRotY =
        hoverActive.current && parallaxAmp > 0.01
          ? pointerNdc.current.x * 0.14 * parallaxAmp
          : 0;
      const targetRotX =
        hoverActive.current && parallaxAmp > 0.01
          ? -pointerNdc.current.y * 0.09 * parallaxAmp
          : 0;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        0.055
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        0.055
      );
    }

    if (introProgress.current < 1) {
      introProgress.current = Math.min(1, introProgress.current + dt * 0.95);
    }

    raycaster.setFromCamera(pointerNdc.current, state.camera);
    hitPlane.setFromNormalAndCoplanarPoint(
      new THREE.Vector3(0, 0, 1),
      groupRef.current.position
    );

    if (raycaster.ray.intersectPlane(hitPlane, hitPoint)) {
      groupRef.current.worldToLocal(hitPoint);
      prevMouse3D.current.copy(mouse3D.current);
      mouse3D.current.copy(hitPoint);

      const vx = (mouse3D.current.x - prevMouse3D.current.x) / Math.max(dt, 0.008);
      const vy = (mouse3D.current.y - prevMouse3D.current.y) / Math.max(dt, 0.008);
      mouseVel.current.x = THREE.MathUtils.lerp(mouseVel.current.x, vx * 0.18, 0.35);
      mouseVel.current.y = THREE.MathUtils.lerp(mouseVel.current.y, vy * 0.18, 0.35);
    }

    const readIdx = pingPongIndex.current;
    const writeIdx = 1 - readIdx;

    // 1. Update Velocity FBO
    gpu.velMat.uniforms.uPosTex.value = gpu.posRT[readIdx].texture;
    gpu.velMat.uniforms.uVelTex.value = gpu.velRT[readIdx].texture;
    gpu.velMat.uniforms.uMouse3D.value.copy(mouse3D.current);
    gpu.velMat.uniforms.uMouseVel.value.copy(mouseVel.current);
    gpu.velMat.uniforms.uHoverActive.value = hoverActive.current;
    gpu.velMat.uniforms.uDelta.value = dt;
    gpu.velMat.uniforms.uTime.value = state.clock.elapsedTime;
    gpu.velMat.uniforms.uIntroProgress.value = introProgress.current;
    gpu.velMat.uniforms.uScrollDissolve.value = scrollDissolve;
    gpu.velMat.uniforms.uNetworkForm.value = networkForm;
    gpu.velMat.uniforms.uTransit.value = transit;
    gpu.velMat.uniforms.uFinale.value = reducedMotion
      ? scrollState.finale
      : THREE.MathUtils.damp(gpu.velMat.uniforms.uFinale.value, scrollState.finale, 3.5, dt);
    gpu.velMat.uniforms.uFinaleScaleX.value = isDesktop ? 1.0 : 0.5;
    gpu.velMat.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;

    const prevTarget = gl.getRenderTarget();
    gpu.quadMesh.material = gpu.velMat;
    gl.setRenderTarget(gpu.velRT[writeIdx]);
    gl.render(gpu.simScene, gpu.simCamera);

    // 2. Update Position FBO
    gpu.posMat.uniforms.uPosTex.value = gpu.posRT[readIdx].texture;
    gpu.posMat.uniforms.uVelTex.value = gpu.velRT[writeIdx].texture;
    gpu.posMat.uniforms.uDelta.value = dt;
    gpu.posMat.uniforms.uTime.value = state.clock.elapsedTime;
    gpu.posMat.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;

    gpu.quadMesh.material = gpu.posMat;
    gl.setRenderTarget(gpu.posRT[writeIdx]);
    gl.render(gpu.simScene, gpu.simCamera);

    gl.setRenderTarget(prevTarget);

    // 3. Bind updated textures & uniforms to render shader
    const basePointSize = simSize >= 280 ? 2.05 : simSize >= 200 ? 2.65 : 3.5;
    const activeProjectId = usePortfolioStore.getState().activeProjectId;
    // The finale lifts the editorial dim again so the closing horizon shines behind Contact
    const editorialDim = THREE.MathUtils.lerp(
      1.0 - scrollState.editorialDepth * 0.68,
      1.0,
      scrollState.finale
    );
    const targetDim = activeProjectId ? 0.24 : editorialDim;
    gpu.particleMat.uniforms.uPosTex.value = gpu.posRT[writeIdx].texture;
    gpu.particleMat.uniforms.uVelTex.value = gpu.velRT[writeIdx].texture;
    gpu.particleMat.uniforms.uNetworkForm.value = networkForm;
    gpu.particleMat.uniforms.uTransit.value = transit;
    gpu.particleMat.uniforms.uFinale.value = gpu.velMat.uniforms.uFinale.value;
    gpu.particleMat.uniforms.uSceneDim.value = THREE.MathUtils.damp(
      gpu.particleMat.uniforms.uSceneDim.value,
      targetDim,
      4.5,
      dt
    );
    gpu.particleMat.uniforms.uPointSize.value = THREE.MathUtils.lerp(
      basePointSize,
      basePointSize * 0.68,
      networkForm
    );
    gpu.particleMat.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);

    pingPongIndex.current = writeIdx;
  });

  return (
    <>
      <AmbientDust reducedMotion={reducedMotion} />
      <group ref={groupRef}>
        <points
          ref={pointsRef}
          geometry={gpu.particleGeo}
          material={gpu.particleMat}
          frustumCulled={false}
        />
      </group>
    </>
  );
}
