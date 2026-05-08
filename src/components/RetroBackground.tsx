"use client";
import { useEffect, useRef } from "react";

interface Particle {
  x: number; y: number;
  size: number; speed: number;
  color: string; delay: number;
  el: HTMLDivElement;
}

const COLORS = ["#CE05E8","#DC0073","#F5B700","#89FC00","#008BF8"];

export default function RetroBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const particles: Particle[] = [];

    for (let i = 0; i < 18; i++) {
      const el = document.createElement("div");
      el.className = "particle";
      const size = Math.random() * 6 + 3;
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const speed = Math.random() * 15 + 12;
      const delay = Math.random() * -speed;
      el.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        background: ${color};
        left: ${Math.random() * 100}%;
        animation-duration: ${speed}s;
        animation-delay: ${delay}s;
        opacity: 0.35;
      `;
      container.appendChild(el);
      particles.push({ x: 0, y: 0, size, speed, color, delay, el });
    }

    return () => {
      particles.forEach(p => p.el.remove());
    };
  }, []);

  return (
    <>
      <div className="retro-bg" ref={containerRef} />
      <div className="scanlines" />
    </>
  );
}
