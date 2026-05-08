"use client";
import { motion } from "framer-motion";

const items = [
  "◈ SELF-HEALING ROADS",
  "◎ V2V HAZARD ALERTS",
  "◉ WRMS INTELLIGENCE",
  "◈ POTHOLE PREDICTION",
  "◎ COMFORT-AWARE ROUTING",
  "◉ REAL-TIME NETWORK",
  "◈ 74KM PILOT ROUTE",
  "◎ 50M WARNING RADIUS",
];

export default function Ticker() {
  const doubled = [...items, ...items];
  return (
    <div className="ticker-wrap" style={{ zIndex:3, position:"relative" }}>
      <div className="ticker-track">
        {doubled.map((item, i) => (
          <span key={i} style={{
            fontFamily:"var(--font-mono)",
            fontWeight:700,
            fontSize:"0.72rem",
            letterSpacing:"0.15em",
            color: i % 3 === 0 ? "var(--lime)" : i % 3 === 1 ? "var(--yellow)" : "#fff",
          }}>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
