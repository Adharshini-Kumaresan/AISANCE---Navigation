"use client";
import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export default function RetroCursor() {
  const outerX = useMotionValue(0);
  const outerY = useMotionValue(0);
  const innerX = useMotionValue(0);
  const innerY = useMotionValue(0);
  const glowX = useMotionValue(0);
  const glowY = useMotionValue(0);

  const springX = useSpring(outerX, { stiffness: 80, damping: 18, mass: 0.5 });
  const springY = useSpring(outerY, { stiffness: 80, damping: 18, mass: 0.5 });
  const glowSpringX = useSpring(glowX, { stiffness: 40, damping: 20 });
  const glowSpringY = useSpring(glowY, { stiffness: 40, damping: 20 });

  const outerScale = useMotionValue(1);
  const outerColor = useRef("#0A0A0A");
  const outerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      innerX.set(e.clientX);
      innerY.set(e.clientY);
      outerX.set(e.clientX);
      outerY.set(e.clientY);
      glowX.set(e.clientX);
      glowY.set(e.clientY);
    };

    const onEnter = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (el.matches("a, button, [data-cursor='hover'], .btn-retro")) {
        outerScale.set(2.5);
        if (outerRef.current) {
          outerRef.current.style.borderColor = "var(--lime)";
          outerRef.current.style.background = "rgba(137,252,0,0.12)";
        }
      }
    };

    const onLeave = () => {
      outerScale.set(1);
      if (outerRef.current) {
        outerRef.current.style.borderColor = "var(--ink)";
        outerRef.current.style.background = "transparent";
      }
    };

    const onClick = () => {
      outerScale.set(0.7);
      setTimeout(() => outerScale.set(1), 150);
    };

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseover", onEnter);
    document.addEventListener("mouseout", onLeave);
    document.addEventListener("click", onClick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onEnter);
      document.removeEventListener("mouseout", onLeave);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <>
      {/* Glow halo */}
      <motion.div
        className="cursor-glow"
        style={{ x: glowSpringX, y: glowSpringY, translateX: "-50%", translateY: "-50%" }}
      />
      {/* Ring */}
      <motion.div
        ref={outerRef}
        className="cursor-outer"
        style={{ x: springX, y: springY, scale: outerScale, translateX: "-50%", translateY: "-50%" }}
      />
      {/* Dot */}
      <motion.div
        className="cursor-inner"
        style={{ x: innerX, y: innerY, translateX: "-50%", translateY: "-50%" }}
      />
    </>
  );
}
