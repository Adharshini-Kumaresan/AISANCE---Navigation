"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const navLinks = [
  { label: "Product", href: "#how-it-works" },
  { label: "Network", href: "#network" },
  { label: "Pilot",   href: "#stats" },
  { label: "Contact", href: "#cta" },
];

export default function RetroNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
      style={{
        position: "fixed",
        top: 0, left: 0, right: 0,
        zIndex: 200,
        padding: "12px 0",
        background: scrolled ? "rgba(237,232,220,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        borderBottom: scrolled ? "2.5px solid #0A0A0A" : "none",
        transition: "all 0.3s ease",
      }}
    >
      <div className="container" style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        {/* Logo — retro window style */}
        <a href="#" style={{ textDecoration:"none" }}>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "6px 14px",
            border: "2.5px solid #0A0A0A",
            borderRadius: 10,
            background: "#0A0A0A",
            boxShadow: "3px 3px 0 #89FC00",
          }}>
            <div style={{
              width:20, height:20,
              borderRadius:"50%",
              border:"2px solid #89FC00",
              display:"flex", alignItems:"center", justifyContent:"center",
            }}>
              <div style={{ width:6, height:6, borderRadius:"50%", background:"#89FC00" }} />
            </div>
            <span style={{
              fontFamily:"var(--font-mono)",
              fontWeight:700,
              fontSize:"0.82rem",
              letterSpacing:"0.1em",
              color:"#89FC00",
            }}>
              AISANCE<span style={{ color:"#F5B700" }}>NAV</span>
            </span>
          </div>
        </a>

        {/* Desktop links */}
        <div style={{ display:"flex", alignItems:"center", gap:8 }} className="desktop-nav">
          {navLinks.map((l) => (
            <a key={l.label} href={l.href}
              style={{
                fontFamily:"var(--font-mono)",
                fontSize:"0.72rem",
                fontWeight:700,
                letterSpacing:"0.12em",
                textTransform:"uppercase",
                color:"var(--ink)",
                textDecoration:"none",
                padding:"6px 14px",
                borderRadius:8,
                border:"2px solid transparent",
                transition:"all 0.15s ease",
              }}
              onMouseEnter={e=>{
                (e.currentTarget as HTMLElement).style.border="2px solid var(--ink)";
                (e.currentTarget as HTMLElement).style.background="var(--lime)";
                (e.currentTarget as HTMLElement).style.boxShadow="2px 2px 0 var(--ink)";
              }}
              onMouseLeave={e=>{
                (e.currentTarget as HTMLElement).style.border="2px solid transparent";
                (e.currentTarget as HTMLElement).style.background="transparent";
                (e.currentTarget as HTMLElement).style.boxShadow="none";
              }}
            >
              {l.label}
            </a>
          ))}
        </div>

        {/* CTA group */}
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <a href="/login"
            style={{
              display:"inline-flex", alignItems:"center",
              padding:"8px 18px",
              fontFamily:"var(--font-mono)", fontWeight:700,
              fontSize:"0.7rem", letterSpacing:"0.1em",
              textDecoration:"none", textTransform:"uppercase",
              background:"rgba(0,139,248,0.1)",
              color:"var(--blue)",
              border:"2.5px solid var(--blue)",
              borderRadius:10,
              boxShadow:"3px 3px 0 var(--blue)",
              transition:"all 0.15s ease",
            }}
            onMouseEnter={e=>{
              (e.currentTarget as HTMLElement).style.background="var(--blue)";
              (e.currentTarget as HTMLElement).style.color="#fff";
              (e.currentTarget as HTMLElement).style.boxShadow="1px 1px 0 var(--blue)";
              (e.currentTarget as HTMLElement).style.transform="translate(2px,2px)";
            }}
            onMouseLeave={e=>{
              (e.currentTarget as HTMLElement).style.background="rgba(0,139,248,0.1)";
              (e.currentTarget as HTMLElement).style.color="var(--blue)";
              (e.currentTarget as HTMLElement).style.boxShadow="3px 3px 0 var(--blue)";
              (e.currentTarget as HTMLElement).style.transform="none";
            }}
          >
            LOGIN →
          </a>
          <a href="#cta" className="btn-retro lime" style={{ textDecoration:"none", fontSize:"0.7rem" }}>
            EARLY ACCESS →
          </a>
        </div>
      </div>

      <style>{`
        @media(max-width:768px){.desktop-nav{display:none!important;}}
      `}</style>
    </motion.nav>
  );
}
