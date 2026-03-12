"use client";

import { createContext, useContext, useCallback, useState, useEffect } from "react";

interface TransitionContextType {
  navigateTo: (targetId: string) => void;
}

const TransitionContext = createContext<TransitionContextType>({
  navigateTo: () => {},
});

export function usePageTransition() {
  return useContext(TransitionContext);
}

/**
 * Provides a cinematic wipe transition when navigating between sections.
 * Two curtain panels slide in from top and bottom, meet in the middle,
 * then part to reveal the new section.
 */
export default function PageTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [phase, setPhase] = useState<"idle" | "enter" | "hold" | "exit">("idle");
  const [targetLabel, setTargetLabel] = useState("");

  const sectionLabels: Record<string, string> = {
    "": "首页",
    gallery: "精选作品",
    about: "关于我",
    contact: "联系方式",
  };

  const navigateTo = useCallback((targetId: string) => {
    // Determine scroll target
    const cleanId = targetId.replace("#", "");
    setTargetLabel(sectionLabels[cleanId] || "");

    // Phase 1: curtains enter
    setPhase("enter");

    setTimeout(() => {
      // Phase 2: hold — scroll while curtains cover the screen
      setPhase("hold");

      if (cleanId === "") {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      } else {
        const el = document.getElementById(cleanId);
        if (el) {
          window.scrollTo({
            top: el.offsetTop - 64,
            behavior: "instant" as ScrollBehavior,
          });
        }
      }

      // Phase 3: curtains exit
      setTimeout(() => {
        setPhase("exit");
        setTimeout(() => setPhase("idle"), 600);
      }, 300);
    }, 500);
  }, []);

  return (
    <TransitionContext.Provider value={{ navigateTo }}>
      {children}

      {/* Transition overlay */}
      {phase !== "idle" && (
        <div className="fixed inset-0 z-[100] pointer-events-none">
          {/* Top curtain */}
          <div
            className={`absolute top-0 left-0 right-0 h-1/2 transition-transform ease-[cubic-bezier(0.76,0,0.24,1)] ${
              phase === "enter" || phase === "hold"
                ? "translate-y-0 duration-500"
                : "duration-600 -translate-y-full"
            }`}
            style={{
              background: "linear-gradient(to bottom, #0a0a0a, #111)",
              transformOrigin: "top",
            }}
          />

          {/* Bottom curtain */}
          <div
            className={`absolute bottom-0 left-0 right-0 h-1/2 transition-transform ease-[cubic-bezier(0.76,0,0.24,1)] ${
              phase === "enter" || phase === "hold"
                ? "translate-y-0 duration-500"
                : "duration-600 translate-y-full"
            }`}
            style={{
              background: "linear-gradient(to top, #0a0a0a, #111)",
              transformOrigin: "bottom",
            }}
          />

          {/* Center label */}
          <div
            className={`absolute inset-0 flex items-center justify-center transition-opacity ${
              phase === "hold" ? "opacity-100 duration-200" : "opacity-0 duration-300"
            }`}
          >
            <span className="text-xl md:text-2xl font-extralight tracking-[0.3em] uppercase text-white/70">
              {targetLabel}
            </span>
          </div>

          {/* Decorative line at seam */}
          <div
            className={`absolute top-1/2 left-0 right-0 h-px -translate-y-1/2 transition-all ease-[cubic-bezier(0.76,0,0.24,1)] ${
              phase === "hold"
                ? "opacity-100 scale-x-100 duration-300"
                : "opacity-0 scale-x-0 duration-200"
            }`}
            style={{
              background: "linear-gradient(to right, transparent, rgba(255,255,255,0.15), transparent)",
            }}
          />
        </div>
      )}
    </TransitionContext.Provider>
  );
}
