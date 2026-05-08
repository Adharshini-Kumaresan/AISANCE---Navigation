"use client";
import { useRef, useEffect, useState } from "react";
import { motion, useInView } from "framer-motion";

const stats = [
  { value:74,    suffix:" KM",  label:"Pilot Route",              sub:"Dindigul Corridor",        col:"#CE05E8", bg:"#F9E8FF" },
  { value:10000, suffix:"+",    label:"Synthetic Hazard Events",  sub:"Training Dataset",         col:"#008BF8", bg:"#E8F4FF" },
  { value:50,    suffix:"m",    label:"Predictive Warning Range", sub:"V2V Alert Radius",         col:"#89FC00", bg:"#F0FFE0" },
  { value:99,    suffix:"%",    label:"WRMS Detection Accuracy",  sub:"Lab Validated",            col:"#F5B700", bg:"#FFFBE8" },
];

function Counter({ target, suffix, active }: { target:number; suffix:string; active:boolean }) {
  const [val, setVal] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    if (!active || started.current) return;
    started.current = true;
    const dur = 1800;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now-start)/dur, 1);
      const e = 1 - Math.pow(1-p, 3);
      setVal(Math.round(e*target));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [active, target]);
  return <span>{val >= 1000 ? val.toLocaleString() : val}{suffix}</span>;
}

export default function StatsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once:true, margin:"-10%" });

  return (
    <section id="stats" className="section" ref={ref} style={{ background:"#E4DFD3" }}>
      <div className="container">
        {/* Header */}
        <motion.div
          initial={{ opacity:0, y:24 }} animate={inView?{opacity:1,y:0}:{}}
          transition={{ duration:0.6 }}
          style={{ textAlign:"center", marginBottom:64 }}
        >
          <div style={{
            display:"inline-flex", alignItems:"center", gap:8, marginBottom:20,
            border:"2.5px solid var(--ink)", borderRadius:8, padding:"4px 16px",
            fontFamily:"var(--font-mono)", fontSize:"0.65rem", fontWeight:700,
            background:"var(--yellow)", color:"var(--ink)",
            boxShadow:"3px 3px 0 var(--ink)",
          }}>
            TRUST &amp; SCALE
          </div>
          <h2 className="display-md">
            Engineered to{" "}
            <span style={{ color:"var(--purple)" }}>production standards.</span>
          </h2>
        </motion.div>

        {/* Stat cards */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(220px, 1fr))", gap:20 }}>
          {stats.map((s, i) => (
            <motion.div key={s.label}
              initial={{ opacity:0, y:36, rotate: i%2===0?-2:2 }}
              animate={inView?{ opacity:1, y:0, rotate:0 }:{}}
              transition={{ delay:0.1+i*0.12, type:"spring", stiffness:100, damping:14 }}
              whileHover={{ y:-8, rotate:-1.5, scale:1.03, boxShadow:"8px 8px 0 #0A0A0A" }}
              className="retro-window"
              style={{ cursor:"default" }}
            >
              {/* Window bar */}
              <div className="retro-window-bar" style={{ background:s.col }}>
                <div className="win-btn red"/>
                <div className="win-btn yellow"/>
                <div className="win-btn green"/>
                <span className="title">STAT_{String(i+1).padStart(2,"0")}</span>
              </div>
              <div style={{ padding:24, background:s.bg }}>
                {/* Number */}
                <div style={{
                  fontFamily:"var(--font-mono)", fontWeight:800,
                  fontSize:"clamp(2.4rem,5vw,3.6rem)",
                  letterSpacing:"-0.05em", lineHeight:1,
                  color:s.col, marginBottom:10,
                }}>
                  <Counter target={s.value} suffix={s.suffix} active={inView} />
                </div>
                {/* Label */}
                <div style={{
                  fontFamily:"var(--font-sans)", fontWeight:700,
                  fontSize:"0.9rem", color:"var(--ink)", marginBottom:4,
                }}>
                  {s.label}
                </div>
                <div style={{
                  fontFamily:"var(--font-mono)", fontSize:"0.6rem",
                  color:"#888", letterSpacing:"0.1em", textTransform:"uppercase",
                  marginBottom:16,
                }}>
                  {s.sub}
                </div>
                {/* Accent bar */}
                <div style={{
                  height:4, borderRadius:2,
                  background: inView ? s.col : "rgba(0,0,0,0.1)",
                  transition:`background 0.3s ease, width ${0.8+i*0.2}s ease`,
                  border:"1px solid rgba(0,0,0,0.1)",
                }} />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
