"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import { ParticlePortrait } from "./ParticlePortrait";
import { JellyfishParticles } from "./JellyfishParticles";
import { ConstellationNetwork } from "./ConstellationNetwork";
import { CameraRig } from "./CameraRig";

export function HeroCanvas() {
  const isTabVisible = usePortfolioStore((s) => s.isTabVisible);
  const qualityTier = usePortfolioStore((s) => s.qualityTier);
  const setQualityTier = usePortfolioStore((s) => s.setQualityTier);

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-10"
      aria-hidden="true"
    >
      <Canvas
        dpr={qualityTier === "low" ? [1, 1.5] : [1, 2]}
        frameloop={isTabVisible ? "always" : "never"}
        camera={{ position: [0, 0, 4.35], fov: 38 }}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <PerformanceMonitor
          onDecline={() => {
            if (qualityTier === "high") setQualityTier("medium");
            else if (qualityTier === "medium") setQualityTier("low");
          }}
        />
        <Suspense fallback={null}>
          <CameraRig />
          <JellyfishParticles />
          <ParticlePortrait />
          <ConstellationNetwork />
          {qualityTier !== "low" && (
            <EffectComposer multisampling={0}>
              <Bloom
                luminanceThreshold={0.65}
                mipmapBlur
                intensity={0.42}
                radius={0.62}
              />
              <Vignette eskil={false} offset={0.22} darkness={0.55} />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
