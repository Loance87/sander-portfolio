"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { scrollState } from "@/lib/scrollState";
import { CONSTELLATION_NODES } from "@/lib/constellation";
import { usePortfolioStore } from "@/store/usePortfolioStore";

const FINALE_POS = new THREE.Vector3(0, 0, 2.4);
const FINALE_LOOK = new THREE.Vector3(0, 0.1, -2.0);

export function CameraRig() {
  const { camera, gl, size } = useThree();
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const activeProjectId = usePortfolioStore((s) => s.activeProjectId);
  const isMobile = size.width < 768;

  const pointerNdc = useRef(new THREE.Vector2(0, 0));
  const currentPos = useRef(new THREE.Vector3(0, 0, 4.35));
  const currentLook = useRef(new THREE.Vector3(0, 0, 0));
  const tempPos = useMemo(() => new THREE.Vector3(), []);
  const tempLook = useMemo(() => new THREE.Vector3(), []);

  const { posCurve, lookCurve } = useMemo(() => {
    const pos = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 4.35),
      new THREE.Vector3(0.38, 0.16, 1.5),
      new THREE.Vector3(-0.42, 0.32, -2.2),
      new THREE.Vector3(0.0, 0.12, -4.4),
    ]);

    const look = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.15, 0.0, -3.5),
      new THREE.Vector3(-0.08, 0.0, -8.2),
      new THREE.Vector3(0.0, 0.05, -9.8),
    ]);

    return { posCurve: pos, lookCurve: look };
  }, []);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const rect = gl.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerNdc.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [gl]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const activeNode = activeProjectId
      ? CONSTELLATION_NODES.find((n) => n.projectId === activeProjectId)
      : null;

    if (activeNode) {
      const [nx, ny, nz] = activeNode.position;
      if (isMobile) {
        tempPos.set(nx * 0.46, ny * 0.88 + 0.1, nz + 2.55);
        tempLook.set(nx * 0.46, ny * 0.88, nz);
      } else {
        // Offset camera slightly right so the 3D node frames cleanly on the left beside the 2D panel
        tempPos.set(nx + 0.85, ny + 0.12, nz + 2.35);
        tempLook.set(nx + 0.55, ny, nz);
      }
    } else {
      const t = THREE.MathUtils.clamp(scrollState.smooth, 0, 1);
      posCurve.getPointAt(t, tempPos);
      lookCurve.getPointAt(t, tempLook);

      if (isMobile) {
        tempPos.z += THREE.MathUtils.lerp(0.95, 1.25, t);
      } else if (!reducedMotion) {
        const networkWeight = THREE.MathUtils.smoothstep(t, 0.45, 0.9);
        tempPos.x += pointerNdc.current.x * 0.18 * networkWeight;
        tempPos.y += pointerNdc.current.y * 0.12 * networkWeight;
      }

      // Contact finale: settle into a calm frontal view of the particle horizon
      const finale = scrollState.finale;
      if (finale > 0) {
        tempPos.lerp(FINALE_POS, finale);
        tempLook.lerp(FINALE_LOOK, finale);
      }
    }

    const dampSpeed = activeNode ? 3.2 : 4.2;

    if (reducedMotion) {
      currentPos.current.copy(tempPos);
      currentLook.current.copy(tempLook);
    } else {
      currentPos.current.x = THREE.MathUtils.damp(currentPos.current.x, tempPos.x, dampSpeed, dt);
      currentPos.current.y = THREE.MathUtils.damp(currentPos.current.y, tempPos.y, dampSpeed, dt);
      currentPos.current.z = THREE.MathUtils.damp(currentPos.current.z, tempPos.z, dampSpeed, dt);

      currentLook.current.x = THREE.MathUtils.damp(currentLook.current.x, tempLook.x, dampSpeed, dt);
      currentLook.current.y = THREE.MathUtils.damp(currentLook.current.y, tempLook.y, dampSpeed, dt);
      currentLook.current.z = THREE.MathUtils.damp(currentLook.current.z, tempLook.z, dampSpeed, dt);
    }

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLook.current);
  });

  return null;
}
