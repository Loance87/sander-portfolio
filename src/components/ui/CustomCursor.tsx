"use client";

import { useEffect, useRef } from "react";
import { usePortfolioStore } from "@/store/usePortfolioStore";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const cursorVariant = usePortfolioStore((s) => s.cursorVariant);
  const cursorLabel = usePortfolioStore((s) => s.cursorLabel);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      document.body.classList.remove("has-custom-cursor");
      return;
    }

    const finePointer = window.matchMedia("(pointer: fine)");
    if (!finePointer.matches) return;

    document.body.classList.add("has-custom-cursor");

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const dotPos = { ...pos };
    const ringPos = { ...pos };
    let visible = false;
    let rafId = 0;

    const setVisibility = (show: boolean) => {
      if (visible === show) return;
      visible = show;
      if (dotRef.current) dotRef.current.style.opacity = show ? "1" : "0";
      if (ringRef.current) ringRef.current.style.opacity = show ? "1" : "0";
      if (labelRef.current) labelRef.current.style.opacity = show ? "1" : "0";
    };

    const onPointerMove = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      setVisibility(true);
    };

    const onPointerLeave = () => setVisibility(false);

    const tick = () => {
      dotPos.x += (pos.x - dotPos.x) * 0.42;
      dotPos.y += (pos.y - dotPos.y) * 0.42;
      ringPos.x += (pos.x - ringPos.x) * 0.16;
      ringPos.y += (pos.y - ringPos.y) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`;
      }
      if (labelRef.current) {
        labelRef.current.style.transform = `translate3d(${ringPos.x + 28}px, ${ringPos.y}px, 0) translateY(-50%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      document.body.classList.remove("has-custom-cursor");
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  const isPointer = cursorVariant === "pointer";

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[90] hidden opacity-0 transition-[width,height,background-color,opacity] duration-200 md:block"
        style={{
          width: isPointer ? "6px" : "5px",
          height: isPointer ? "6px" : "5px",
          borderRadius: "9999px",
          backgroundColor: isPointer ? "var(--accent-amber)" : "var(--fg-pearl)",
        }}
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[89] hidden opacity-0 transition-[width,height,border-color,background-color,opacity] duration-300 ease-out md:block"
        style={{
          width: isPointer ? "44px" : "28px",
          height: isPointer ? "44px" : "28px",
          borderRadius: "9999px",
          border: isPointer
            ? "1px solid rgba(217, 167, 106, 0.72)"
            : "1px solid rgba(242, 239, 233, 0.28)",
          backgroundColor: isPointer
            ? "rgba(217, 167, 106, 0.08)"
            : "transparent",
        }}
      />
      {cursorLabel && (
        <div
          ref={labelRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-[91] hidden rounded-full border border-[var(--accent-amber)]/45 bg-[var(--bg-void)]/85 px-3 py-1 text-[11px] tracking-[0.16em] text-[var(--fg-pearl)] uppercase backdrop-blur-md md:block"
        >
          {cursorLabel}
        </div>
      )}
    </>
  );
}
