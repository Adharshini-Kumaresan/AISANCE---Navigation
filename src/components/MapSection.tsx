"use client";
import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import type { HazardInfo } from "@/components/LandingMap";

// ── Dynamic import — Leaflet cannot run on server ──────
const LandingMap = dynamic(() => import("@/components/LandingMap"), {
  ssr: false,
  loading: () => (
    <div style={{ width:"100%", height:"100%", background:"#080810",
      display:"flex", alignItems:"center", justifyContent:"center",
      fontFamily:"monospace", color:"#89FC00", fontSize:"0.72rem", letterSpacing:"0.15em",
      flexDirection:"column", gap:12 }}>
      <div style={{ width:28, height:28, border:"2.5px solid #89FC00", borderTopColor:"transparent",
        borderRadius:"50%", animation:"mapSpin 0.7s linear infinite" }} />
      INITIALIZING MAP...
      <style>{`@keyframes mapSpin{to{transform:rotate(360deg)}}`}</style>
    </div>
  ),
});

const ALERTS = [
  { id:1, msg:"⚠ Pothole — Severity HIGH — NH44 Dindigul",       col:"#DC0073", time:"00:01" },
  { id:2, msg:"🚗 V2V Alert broadcast — 4 vehicles notified",     col:"#F5B700", time:"00:02" },
  { id:3, msg:"✓ Route recalculated — smooth path selected",      col:"#89FC00", time:"00:04" },
  { id:4, msg:"⚡ WRMS spike detected — validating...",           col:"#008BF8", time:"00:06" },
  { id:5, msg:"⚠ Speed-bump cluster — PSNA Approach Road",       col:"#CE05E8", time:"00:09" },
  { id:6, msg:"✓ Hazard logged — road twin updated",              col:"#89FC00", time:"00:11" },
];

export default function MapSection() {
  const ref    = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once:true, margin:"-10%" });

  const [activeHazard, setActiveHazard] = useState<HazardInfo | null>(null);
  const SEV_COL: Record<string,string> = { HIGH:"#DC0073", MED:"#F5B700", LOW:"#89FC00" };

  return (
    <section id="map" className="section" ref={ref}>
      <div className="container">

        {/* ── Header ──────────────────────────────────── */}
        <motion.div
          initial={{ opacity:0, y:24 }} animate={inView?{opacity:1,y:0}:{}}
          transition={{ duration:0.6 }}
          style={{ marginBottom:40 }}
        >
          <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:12 }}>
            <span className="label" style={{ background:"var(--blue)", color:"#fff",
              padding:"4px 12px", borderRadius:6, border:"2px solid var(--ink)" }}>
              LIVE SYSTEM PREVIEW
            </span>
            <div className="retro-pill" style={{ background:"#0A0A14", color:"var(--lime)", border:"2px solid var(--lime)" }}>
              <span className="blink-dot" style={{ background:"var(--lime)" }} />
              STREAMING
            </div>
          </div>
          <h2 className="display-md">
            Every road.{" "}
            <span style={{ backgroundImage:"linear-gradient(90deg, var(--blue), var(--purple))",
              backgroundClip:"text", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
              Continuously mapped.
            </span>
          </h2>
        </motion.div>

        {/* ── Retro map window ─────────────────────────── */}
        <motion.div
          initial={{ opacity:0, y:40, scale:0.97 }}
          animate={inView?{opacity:1,y:0,scale:1}:{}}
          transition={{ duration:0.7, delay:0.2 }}
          className="retro-window"
          style={{ overflow:"hidden" }}
        >
          {/* Title bar */}
          <div className="retro-window-bar" style={{ background:"#0A0A0A" }}>
            <div className="win-btn red"/>
            <div className="win-btn yellow"/>
            <div className="win-btn green"/>
            <span className="title" style={{ color:"#89FC00" }}>
              AISANCE_HAZARD_MAP.live // Dindigul Pilot Corridor
            </span>
            <div style={{ marginLeft:"auto", display:"flex", gap:6, alignItems:"center" }}>
              <span style={{ fontFamily:"var(--font-mono)", fontSize:"0.55rem",
                color:"rgba(137,252,0,0.5)", letterSpacing:"0.08em" }}>
                OSM + OSRM
              </span>
            </div>
          </div>

          {/* Body: map + sidebar */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 280px" }}>

            {/* ── Real Leaflet map ────────────────────── */}
            <div style={{ background:"#080810", position:"relative", height:400 }}>
              {inView && <LandingMap onHazardClick={setActiveHazard} />}

              {/* Status chips — absolute over map */}
              <div style={{ position:"absolute", top:12, right:12, display:"flex",
                flexDirection:"column", gap:6, zIndex:500 }}>
                {[
                  { lbl:"4 HAZARDS", col:"#DC0073" },
                  { lbl:"3 VEHICLES",col:"#F5B700" },
                  { lbl:"NET: OK",   col:"#89FC00" },
                ].map(c=>(
                  <div key={c.lbl} style={{
                    padding:"4px 10px", border:`2px solid ${c.col}`, borderRadius:6,
                    background:`${c.col}22`, fontFamily:"var(--font-mono)", fontSize:"0.6rem",
                    fontWeight:700, color:c.col, backdropFilter:"blur(4px)",
                  }}>{c.lbl}</div>
                ))}
              </div>

              {/* Route legend — absolute over map */}
              <div style={{ position:"absolute", bottom:12, left:12, zIndex:500,
                background:"rgba(8,8,16,0.75)", borderRadius:6, padding:"8px 10px",
                border:"1px solid rgba(137,252,0,0.15)", backdropFilter:"blur(4px)" }}>
                {[
                  { col:"#008BF8", lbl:"Fastest route" },
                  { col:"#89FC00", lbl:"Smoothest route" },
                  { col:"#DC0073", lbl:"Alternate route" },
                ].map(l=>(
                  <div key={l.lbl} style={{ display:"flex", alignItems:"center",
                    gap:8, marginBottom:4 }}>
                    <div style={{ width:18, height:3, background:l.col, borderRadius:2 }}/>
                    <span style={{ fontFamily:"var(--font-mono)", fontSize:"0.58rem",
                      color:"rgba(255,255,255,0.65)" }}>{l.lbl}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Alert sidebar ───────────────────────── */}
            <div className="terminal" style={{ borderRadius:0, borderLeft:"2.5px solid #0A0A0A", boxShadow:"none" }}>
              <div className="terminal-bar">
                <span className="blink-dot" style={{ width:6,height:6,background:"#89FC00",borderRadius:"50%",display:"inline-block" }}/>
                LIVE_ALERTS.stream
              </div>
              <div className="terminal-body">
                {ALERTS.map((a,i)=>(
                  <motion.div key={a.id}
                    initial={{ opacity:0, x:-12 }}
                    animate={inView?{opacity:1,x:0}:{}}
                    transition={{ delay:1+i*0.22, duration:0.4 }}
                    style={{ marginBottom:12, borderLeft:`2px solid ${a.col}`, paddingLeft:8 }}
                  >
                    <div style={{ color:"rgba(137,252,0,0.4)", fontSize:"0.55rem", marginBottom:2 }}>
                      +{a.time}
                    </div>
                    <div style={{ fontSize:"0.63rem", color:"rgba(255,255,255,0.85)" }}>
                      {a.msg}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Hazard detail popup (appears when marker clicked) ── */}
        <AnimatePresence>
          {activeHazard && (
            <motion.div
              initial={{ opacity:0, y:16, scale:0.92 }}
              animate={{ opacity:1, y:0, scale:1 }}
              exit={{ opacity:0, y:16, scale:0.92 }}
              transition={{ type:"spring", stiffness:200, damping:22 }}
              style={{ marginTop:16, border:`2.5px solid ${SEV_COL[activeHazard.severity]}`,
                borderRadius:14, overflow:"hidden",
                boxShadow:`4px 4px 0 var(--ink), 0 0 24px ${SEV_COL[activeHazard.severity]}30` }}
            >
              {/* Window bar */}
              <div style={{ background:"var(--ink)", padding:"8px 14px",
                display:"flex", alignItems:"center", gap:8 }}>
                <div style={{ width:9,height:9,borderRadius:"50%",background:"#FF5F57" }}/>
                <div style={{ width:9,height:9,borderRadius:"50%",background:"#FEBC2E" }}/>
                <div style={{ width:9,height:9,borderRadius:"50%",background:"#28C840" }}/>
                <span style={{ fontFamily:"var(--font-mono)", fontSize:"0.6rem", fontWeight:700,
                  color:SEV_COL[activeHazard.severity], letterSpacing:"0.12em", flex:1, textAlign:"center" }}>
                  HAZARD_DETAIL.exe // {activeHazard.severity}
                </span>
                <button onClick={()=>setActiveHazard(null)}
                  style={{ background:"none",border:"none",color:"rgba(255,255,255,0.5)",
                    cursor:"pointer",fontSize:"1rem",lineHeight:1 }}>×</button>
              </div>

              {/* Detail body */}
              <div style={{ background:"var(--bg)", padding:20 }}>
                {/* Comfort bar */}
                <div style={{ marginBottom:14 }}>
                  <div style={{ display:"flex", justifyContent:"space-between",
                    fontFamily:"var(--font-mono)", fontSize:"0.6rem", marginBottom:6 }}>
                    <span>COMFORT SCORE</span>
                    <span style={{ color:SEV_COL[activeHazard.severity], fontWeight:700 }}>
                      {activeHazard.comfort}/100 — {activeHazard.comfort<=40?"SEVERE":activeHazard.comfort<=70?"MODERATE":"COMFORTABLE"}
                    </span>
                  </div>
                  <div style={{ height:8, border:"2px solid var(--ink)", borderRadius:3,
                    background:"rgba(0,0,0,0.08)", overflow:"hidden" }}>
                    <motion.div initial={{ width:0 }} animate={{ width:`${activeHazard.comfort}%` }}
                      transition={{ duration:0.8 }}
                      style={{ height:"100%", background:SEV_COL[activeHazard.severity], borderRadius:2 }}/>
                  </div>
                </div>

                <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8 }}>
                  {[
                    { l:"SEVERITY",   v:activeHazard.severity,        col:SEV_COL[activeHazard.severity] },
                    { l:"REPORTS",    v:`${activeHazard.reports} veh`, col:"var(--ink)" },
                    { l:"WRMS INDEX", v:activeHazard.wrms,             col:"#F5B700" },
                    { l:"ROAD",       v:activeHazard.road,             col:"var(--ink)" },
                    { l:"HAZARD",     v:activeHazard.label,            col:"var(--ink)" },
                    { l:"IMPACT",     v:activeHazard.severity==="HIGH"?"Severe":activeHazard.severity==="MED"?"Moderate":"Minor",
                      col:SEV_COL[activeHazard.severity] },
                  ].map(item=>(
                    <div key={item.l} style={{ background:"rgba(0,0,0,0.04)", borderRadius:8,
                      padding:"8px 10px", border:"1.5px solid rgba(0,0,0,0.08)" }}>
                      <div style={{ fontFamily:"var(--font-mono)", fontSize:"0.5rem",
                        color:"#888", letterSpacing:"0.1em", marginBottom:3 }}>{item.l}</div>
                      <div style={{ fontFamily:"var(--font-mono)", fontWeight:700,
                        fontSize:"0.68rem", color:item.col }}>{String(item.v)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}
