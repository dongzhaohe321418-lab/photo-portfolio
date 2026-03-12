"use client";

import { useEffect, useState } from "react";
import { usePageTransition } from "./PageTransition";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const { navigateTo } = usePageTransition();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      onClick={() => navigateTo("#")}
      className={`fixed bottom-8 right-8 z-40 glass-btn rounded-full w-12 h-12 flex items-center justify-center cursor-pointer transition-all duration-500 ${
        visible
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-4 pointer-events-none"
      }`}
      aria-label="回到顶部"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-white/70">
        <path d="M18 15l-6-6-6 6" />
      </svg>
    </button>
  );
}
