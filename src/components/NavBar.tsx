"use client";

import { useEffect, useState, useCallback } from "react";
import { usePageTransition } from "./PageTransition";

const sections = [
  { id: "hero", label: "摄影集", href: "#" },
  { id: "gallery", label: "作品", href: "#gallery" },
  { id: "about", label: "关于", href: "#about" },
  { id: "contact", label: "联系", href: "#contact" },
];

const navLinks = sections.slice(1); // exclude hero from nav links

export default function NavBar() {
  const [activeId, setActiveId] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const { navigateTo } = usePageTransition();

  const updateActive = useCallback(() => {
    setScrolled(window.scrollY > 80);

    const offsets = sections
      .map((s) => {
        if (s.id === "hero") return { id: s.id, top: 0 };
        const el = document.getElementById(s.id);
        return el ? { id: s.id, top: el.offsetTop - 100 } : null;
      })
      .filter(Boolean) as { id: string; top: number }[];

    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

    // If near the bottom (within 100px), activate the last section
    if (maxScroll - scrollY < 100) {
      setActiveId(offsets[offsets.length - 1].id);
      return;
    }

    let current = "hero";
    for (const sec of offsets) {
      if (scrollY >= sec.top) current = sec.id;
    }
    setActiveId(current);
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", updateActive, { passive: true });
    updateActive();
    return () => window.removeEventListener("scroll", updateActive);
  }, [updateActive]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const targetId = href.replace("#", "");

    // Skip transition if already at this section
    if (targetId === activeId) return;

    navigateTo(href);
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
        scrolled ? "glass" : "bg-transparent"
      }`}
      style={{ borderBottom: scrolled ? undefined : "none" }}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <a
          href="#"
          onClick={(e) => handleNavClick(e, "#")}
          className={`text-lg font-light tracking-[0.3em] uppercase transition-all duration-500 ${
            scrolled ? "text-accent" : "text-white/80"
          }`}
        >
          摄影集
        </a>
        <div className="flex items-center gap-8">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              className={`relative text-sm tracking-widest uppercase transition-all duration-300 py-1 ${
                activeId === item.id
                  ? "text-accent"
                  : "text-muted hover:text-accent"
              }`}
            >
              {item.label}
              {/* Active indicator line */}
              <span
                className={`absolute -bottom-1 left-0 h-px bg-white transition-all duration-500 ${
                  activeId === item.id ? "w-full opacity-100" : "w-0 opacity-0"
                }`}
              />
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
