"use client";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

/* ── Retro Window Component ─────────────────────────── */
function RetroWin({
  title, children, color="#0A0A0A", accentColor="#89FC00",
  style={}, className="", delay=0,
}: {
  title: string; children: React.ReactNode;
  color?: string; accentColor?: string;
  style?: React.CSSProperties; className?: string; delay?: number;
}) {
  return (
    <motion.div
      className={`retro-window ${className}`}
      style={style}
      initial={{ opacity:0, scale:0.85, y:20 }}
      animate={{ opacity:1, scale:1, y:0 }}
      transition={{ delay, type:"spring", stiffness:120, damping:16 }}
    >
      <div className="retro-window-bar" style={{ background: color }}>
        <div className="win-btn red" />
        <div className="win-btn yellow" />
        <div className="win-btn green" />
        <span className="title" style={{ color: accentColor }}>{title}</span>
      </div>
      {children}
    </motion.div>
  );
}

/* ── Glitch Headline Word ───────────────────────────── */
function GlitchWord({ word, accent }: { word: string; accent?: boolean }) {
  return (
    <motion.span
      className={accent ? "glitch" : ""}
      data-text={word}
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type:"spring", stiffness:90, damping:15 }}
      style={{
        display: "block",
        ...(accent ? {
          background: "var(--blue)",
          color: "#fff",
          padding: "0 16px 6px",
          borderRadius: 8,
          border: "2.5px solid var(--ink)",
          boxShadow: "4px 4px 0 var(--ink)",
          display: "inline-block",
          fontStyle: "italic",
        } : {}),
      }}
    >
      {word}
    </motion.span>
  );
}

export default function HeroSection() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness:60, damping:20 });
  const springY = useSpring(mouseY, { stiffness:60, damping:20 });

  const [time, setTime] = useState("00:00:00");
  const [hazardCount, setHazardCount] = useState(127);

  useEffect(() => {
    const fn = (e: MouseEvent) => {
      mouseX.set((e.clientX - window.innerWidth/2) * 0.012);
      mouseY.set((e.clientY - window.innerHeight/2) * 0.012);
    };
    window.addEventListener("mousemove", fn);
    return () => window.removeEventListener("mousemove", fn);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      const now = new Date();
      setTime(now.toTimeString().slice(0,8));
      if (Math.random() > 0.7) setHazardCount(c => c + Math.floor(Math.random()*3));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <section id="hero" style={{
      minHeight:"100vh",
      display:"flex",
      flexDirection:"column",
      justifyContent:"center",
      paddingTop:"100px",
      paddingBottom:"60px",
      position:"relative",
      zIndex:2,
      overflow:"hidden",
    }}>
      {/* ── Mouse parallax container ─────────── */}
      <div className="container" style={{ position:"relative" }}>

        {/* ── Status Pill ───────────────────────── */}
        <motion.div
          initial={{ opacity:0, scale:0.8 }}
          animate={{ opacity:1, scale:1 }}
          transition={{ delay:0.2, type:"spring" }}
          style={{ display:"flex", justifyContent:"center", marginBottom:40 }}
        >
          <div className="retro-pill" style={{ background:"var(--ink)", color:"var(--lime)", border:"2.5px solid var(--lime)", boxShadow:"0 0 20px rgba(137,252,0,0.4)" }}>
            <span className="blink-dot" style={{ background:"var(--lime)" }} />
            AISANCE NAV // LIVE HAZARD NETWORK ACTIVE // {time}
          </div>
        </motion.div>

        {/* ── Main headline ─────────────────────── */}
        <div style={{ textAlign:"center", marginBottom:48 }}>
          <motion.div
            style={{ x: springX, y: springY }}
            className="display-xl"
          >
            <motion.div initial={{ y:100,opacity:0 }} animate={{ y:0,opacity:1 }} transition={{ delay:0.3, type:"spring", stiffness:80, damping:14 }}>
              SELF-HEALING
            </motion.div>
            <motion.div
              initial={{ y:100,opacity:0 }}
              animate={{ y:0,opacity:1 }}
              transition={{ delay:0.42, type:"spring", stiffness:80, damping:14 }}
              style={{ display:"flex", justifyContent:"center", marginTop:8 }}
            >
              <span className="glitch" data-text="HAZARD" style={{
                background:"var(--blue)",
                color:"#fff",
                padding:"0 20px 8px",
                borderRadius:10,
                border:"3px solid var(--ink)",
                boxShadow:"5px 5px 0 var(--ink)",
                fontStyle:"italic",
              }}>
                HAZARD
              </span>
            </motion.div>
            <motion.div initial={{ y:100,opacity:0 }} animate={{ y:0,opacity:1 }} transition={{ delay:0.54, type:"spring", stiffness:80, damping:14 }}>
              NAVIGATION
            </motion.div>
          </motion.div>
        </div>

        {/* ── Sub text ──────────────────────────── */}
        <motion.p
          initial={{ opacity:0, y:20 }}
          animate={{ opacity:1, y:0 }}
          transition={{ delay:0.7, duration:0.6 }}
          style={{
            textAlign:"center",
            fontSize:"1rem",
            lineHeight:1.7,
            color:"#3A3A3A",
            maxWidth:540,
            margin:"0 auto 44px",
            fontFamily:"var(--font-mono)",
          }}
        >
          Every vehicle becomes a real-time road intelligence node —
          predicting hazards, detecting discomfort, protecting passengers
          <span style={{ color:"var(--purple)", fontWeight:700 }}> before impact occurs.</span>
        </motion.p>

        {/* ── CTA Buttons ───────────────────────── */}
        <motion.div
          initial={{ opacity:0, y:20 }}
          animate={{ opacity:1, y:0 }}
          transition={{ delay:0.82, duration:0.5 }}
          style={{ display:"flex", gap:14, justifyContent:"center", flexWrap:"wrap", marginBottom:80 }}
        >
          <a href="#cta" className="btn-retro lime glow-lime neon-lime" style={{ textDecoration:"none", fontSize:"0.9rem" }}>
            REQUEST EARLY ACCESS <ArrowRight size={16} />
          </a>
          <a href="#map" className="btn-retro dark" style={{ textDecoration:"none", fontSize:"0.9rem" }}>
            ▶ WATCH LIVE DEMO
          </a>
        </motion.div>

        {/* ── Floating Retro Widget Grid ─────────── */}
        <div style={{ position:"relative", height:320, display:"flex", gap:16, flexWrap:"wrap", justifyContent:"center" }}>

          {/* Widget 1 — System status */}
          <RetroWin title="SYS_STATUS.exe" color="#008BF8" accentColor="#fff" delay={0.9}
            className="float-widget"
            style={{ width:220, position:"absolute", left:"2%", top:0 }}
          >
            <div className="retro-window-body" style={{ padding:14 }}>
              {[["VIBRATION_AI","89%","#89FC00"],["HAZARD_NET","61%","#008BF8"],["WRMS_ENGINE","99%","#CE05E8"]].map(([l,v,c])=>(
                <div key={l} style={{ marginBottom:10 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", fontFamily:"var(--font-mono)", fontSize:"0.6rem", marginBottom:4 }}>
                    <span>{l}</span><span style={{ color:c as string }}>{v}</span>
                  </div>
                  <div className="retro-progress">
                    <div className="retro-progress-fill" style={{ width:v, background:c as string }} />
                  </div>
                </div>
              ))}
            </div>
          </RetroWin>

          {/* Widget 2 — Hazard counter */}
          <RetroWin title="HAZARD_COUNT" color="#DC0073" accentColor="#fff" delay={1.0}
            className="float-widget-2"
            style={{ width:190, position:"absolute", right:"2%", top:20 }}
          >
            <div className="retro-window-body" style={{ padding:16, textAlign:"center" }}>
              <div style={{
                fontFamily:"var(--font-mono)", fontWeight:700,
                fontSize:"2.6rem", color:"var(--crimson)",
                lineHeight:1, letterSpacing:"-0.04em",
              }}>
                {hazardCount.toString().padStart(3,"0")}
              </div>
              <div style={{ fontFamily:"var(--font-mono)", fontSize:"0.6rem", color:"#666", marginTop:4 }}>
                HAZARDS LOGGED / SESSION
              </div>
              <div style={{ marginTop:10 }}>
                <div className="loading-bar">
                  <div className="loading-bar-fill" style={{ background:"var(--crimson)" }} />
                </div>
              </div>
            </div>
          </RetroWin>

          {/* Widget 3 — Route map mini */}
          <RetroWin title="LIVE_ROUTE.map" color="#0A0A0A" accentColor="#89FC00" delay={1.1}
            className="float-widget-3"
            style={{ width:260, position:"absolute", left:"25%", bottom:0 }}
          >
            <div style={{ padding:0, background:"#0A0A14", height:130, position:"relative", overflow:"hidden" }}>
              <svg width="100%" height="100%" viewBox="0 0 260 130">
                <defs>
                  <pattern id="mg" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(137,252,0,0.1)" strokeWidth="0.5"/>
                  </pattern>
                </defs>
                <rect width="260" height="130" fill="url(#mg)" />
                <motion.path
                  d="M 20 90 Q 80 40 130 65 Q 180 90 240 50"
                  fill="none" stroke="#89FC00" strokeWidth="2.5"
                  initial={{ pathLength:0 }} animate={{ pathLength:1 }}
                  transition={{ duration:2, delay:1.3, ease:"easeInOut", repeat:Infinity, repeatDelay:3 }}
                />
                <motion.path
                  d="M 20 90 Q 60 80 110 95 Q 170 110 240 90"
                  fill="none" stroke="#DC0073" strokeWidth="1.5" strokeDasharray="5 4"
                  initial={{ pathLength:0 }} animate={{ pathLength:1 }}
                  transition={{ duration:2.2, delay:1.5, ease:"easeInOut", repeat:Infinity, repeatDelay:3 }}
                />
                {/* Hazard markers */}
                {[[100,68],[170,55]].map(([x,y],i)=>(
                  <g key={i}>
                    <motion.circle cx={x} cy={y} r={12} fill="rgba(220,0,115,0.2)"
                      animate={{ r:[8,16,8], opacity:[0.6,0,0.6] }}
                      transition={{ duration:1.8, delay:i*0.7, repeat:Infinity }}
                    />
                    <circle cx={x} cy={y} r={4} fill="#DC0073" />
                  </g>
                ))}
                {/* Moving vehicle */}
                <motion.rect x={-8} y={60} width={12} height={8} rx={2} fill="#F5B700"
                  animate={{ x:[15,230] }}
                  transition={{ duration:4, delay:1.5, ease:"easeInOut", repeat:Infinity, repeatDelay:1 }}
                />
              </svg>
            </div>
          </RetroWin>

          {/* Widget 4 — Notifications */}
          <RetroWin title="ALERTS.feed" color="#CE05E8" accentColor="#fff" delay={1.2}
            className="float-widget-4"
            style={{ width:200, position:"absolute", right:"22%", bottom:10 }}
          >
            <div style={{ padding:10 }}>
              {[
                { txt:"Pothole detected — NH48", col:"#DC0073" },
                { txt:"V2V alert sent — 3 vehicles", col:"#F5B700" },
                { txt:"Route recalculated", col:"#89FC00" },
              ].map((a,i)=>(
                <motion.div key={i}
                  initial={{ opacity:0, x:-10 }}
                  animate={{ opacity:1, x:0 }}
                  transition={{ delay:1.4+i*0.2 }}
                  style={{
                    fontFamily:"var(--font-mono)", fontSize:"0.58rem",
                    borderLeft:`3px solid ${a.col}`, paddingLeft:8, marginBottom:8,
                    color:"#333",
                  }}
                >
                  {a.txt}
                </motion.div>
              ))}
            </div>
          </RetroWin>
        </div>
      </div>
    </section>
  );
}
