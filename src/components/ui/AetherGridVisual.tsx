"use client";

import { useEffect, useRef, useState } from "react";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function AetherGridVisual({ src }: { src?: string }) {
  // Show live particle-wave sculpture immediately until video is confirmed available
  const [videoReady, setVideoReady] = useState(false);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const locale = usePortfolioStore((s) => s.locale);

  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    fetch(src, { method: "HEAD" })
      .then((res) => {
        if (!cancelled && res.ok) {
          setVideoReady(true);
        }
      })
      .catch(() => {
        // Keep live particle-wave preview
      });
    return () => {
      cancelled = true;
    };
  }, [src]);

  useEffect(() => {
    if (videoReady || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 640;
    const height = 340;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const cols = 44;
    const rows = 24;
    let rafId = 0;

    const render = (timeMs: number) => {
      const t = reducedMotion ? 1.2 : timeMs * 0.0014;
      ctx.fillStyle = "#060911";
      ctx.fillRect(0, 0, width, height);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const u = c / (cols - 1);
          const v = r / (rows - 1);
          const wave =
            Math.sin(u * 6.5 + t) * Math.cos(v * 4.2 - t * 0.8) * 22 +
            Math.sin((u + v) * 9.0 - t * 1.4) * 9;

          const x = 60 + u * (width - 120) + (v - 0.5) * 44;
          const y = 75 + v * (height - 150) + wave;

          const depthNorm = (wave + 32) / 64;
          const radius = 1.1 + depthNorm * 1.9;
          const alpha = 0.28 + depthNorm * 0.68;

          ctx.fillStyle =
            depthNorm > 0.62
              ? `rgba(217, 167, 106, ${alpha})`
              : `rgba(242, 239, 233, ${alpha * 0.85})`;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [videoReady, reducedMotion]);

  const toggleMute = () => {
    if (!videoRef.current) return;
    const next = !muted;
    videoRef.current.muted = next;
    setMuted(next);
  };

  return (
    <div className="relative overflow-hidden border border-[var(--border-hairline)] bg-[#060911]">
      {videoReady && src ? (
        <>
          <video
            ref={videoRef}
            src={src}
            autoPlay
            loop
            muted={muted}
            playsInline
            onError={() => setVideoReady(false)}
            className="aspect-[16/9] w-full object-cover"
          />
          <button
            type="button"
            onClick={toggleMute}
            className="absolute right-3 bottom-3 min-h-[36px] rounded-full border border-[var(--border-hairline)] bg-[var(--bg-void)]/75 px-3 py-1 text-[11px] tracking-[0.16em] text-[var(--fg-pearl)] uppercase backdrop-blur-sm transition-colors hover:border-[var(--accent-amber)]/60 hover:text-[var(--accent-amber)]"
          >
            {muted ? "Geluid aan" : "Geluid uit"}
          </button>
        </>
      ) : (
        <div className="relative">
          <canvas
            ref={canvasRef}
            aria-label="Interactieve deeltjessculptuur voorvertoning van AetherGrid"
            className="block aspect-[16/9] w-full"
          />
          <div className="pointer-events-none absolute inset-x-4 bottom-3 flex items-center justify-between text-[10px] tracking-[0.18em] text-[var(--fg-muted)] uppercase">
            <span>
              {locale === "en" ? "Live particle-wave preview" : "Live deeltjesgolf-preview"}
            </span>
            <span className="text-[var(--accent-amber)]">60 FPS · GPGPU</span>
          </div>
        </div>
      )}
    </div>
  );
}
