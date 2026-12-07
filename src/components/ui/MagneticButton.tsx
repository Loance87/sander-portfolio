"use client";

import { useRef, type ButtonHTMLAttributes, type ReactNode, type Ref } from "react";
import gsap from "gsap";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import { gallerySound } from "@/lib/sound";

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  strength?: number;
  ref?: Ref<HTMLButtonElement>;
}

export function MagneticButton({
  children,
  className = "",
  strength = 0.28,
  ref,
  onMouseEnter,
  onMouseLeave,
  onMouseMove,
  ...props
}: MagneticButtonProps) {
  const innerRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = usePortfolioStore((s) => s.reducedMotion);
  const soundEnabled = usePortfolioStore((s) => s.soundEnabled);
  const setCursor = usePortfolioStore((s) => s.setCursor);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    onMouseMove?.(e);
    if (reducedMotion || !innerRef.current) return;

    const rect = innerRef.current.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);

    const maxOffset = 10;
    const tx = Math.max(-maxOffset, Math.min(maxOffset, relX * strength));
    const ty = Math.max(-maxOffset, Math.min(maxOffset, relY * strength));

    gsap.to(innerRef.current, {
      x: tx,
      y: ty,
      duration: 0.35,
      ease: "power3.out",
      overwrite: "auto",
    });
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    setCursor("pointer");
    gallerySound.playHoverTick(soundEnabled);
    onMouseEnter?.(e);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    setCursor("default");
    if (innerRef.current && !reducedMotion) {
      gsap.to(innerRef.current, {
        x: 0,
        y: 0,
        duration: 0.55,
        ease: "elastic.out(1, 0.45)",
        overwrite: "auto",
      });
    }
    onMouseLeave?.(e);
  };

  const setRefs = (el: HTMLButtonElement | null) => {
    innerRef.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref && typeof ref === "object") {
      (ref as React.MutableRefObject<HTMLButtonElement | null>).current = el;
    }
  };

  return (
    <button
      ref={setRefs}
      type={props.type ?? "button"}
      data-cursor="pointer"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
