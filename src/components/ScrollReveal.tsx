"use client";

import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { CSSProperties } from "react";

type AnimationType =
  | "fade-up"
  | "fade-left"
  | "fade-right"
  | "scale"
  | "blur"
  | "rotate"
  | "bounce";

interface ScrollRevealProps {
  children: React.ReactNode;
  animation?: AnimationType;
  delay?: number;
  className?: string;
  style?: CSSProperties;
}

const animationClassMap: Record<AnimationType, string> = {
  "fade-up": "scroll-fade-up",
  "fade-left": "scroll-fade-left",
  "fade-right": "scroll-fade-right",
  "scale": "scroll-scale",
  "blur": "scroll-blur",
  "rotate": "scroll-rotate",
  "bounce": "scroll-bounce",
};

export default function ScrollReveal({
  children,
  animation = "fade-up",
  delay = 0,
  className = "",
  style,
}: ScrollRevealProps) {
  const { ref, isVisible } = useScrollAnimation({ threshold: 0.1 });

  return (
    <div
      ref={ref}
      className={`scroll-hidden ${animationClassMap[animation]} ${
        isVisible ? "scroll-visible" : ""
      } ${className}`}
      style={{ transitionDelay: `${delay}ms`, ...style }}
    >
      {children}
    </div>
  );
}
