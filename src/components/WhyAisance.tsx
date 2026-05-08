"use client";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const modules = [
  {
    icon: "◈",
    title: "VIBRATION_AI",
    subtitle: "WRMS Intelligence Engine",
    body: "Converts raw IMU vibration data into road discomfort scores. Every spike is classified, validated, and injected into the live road twin.",
    color: "#CE05E8",
    bg: "#F9E8FF",
    tag: "CORE MODULE",
  },
  {
    icon: "◎",
    title: "HAZARD_NET",
    subtitle: "V2V Alert Broadcasting",
    body: "Real-time vehicle-to-vehicle alert system. When a hazard is confirmed, nearby vehicles within 50m receive instant warnings — before they arrive.",
    color: "#008BF8",
    bg: "#E8F4FF",
    tag: "NETWORK",
  },
  {
    icon: "◉",
    title: "ROAD_TWIN",
    subtitle: "Self-Healing Digital Road Map",
    body: "Every vehicle passage updates the living road model. Hazards age, decay, and self-heal as conditions change. The map thinks for itself.",
    color: "#89FC00",
    bg: "#F0FFE0",
    tag: "AI CORE",
  },
];

export default function WhyAisance() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once:true, margin:"-10%" });

  return (
    <section id="why-aisance" className="section" ref={ref}>
      <div className="container">
        {/* Section header */}
        <motion.div
          initial={{ opacity:0, y:32 }} animate={inView?{opacity:1,y:0}:{}}
          transition={{ duration:0.7 }}
          style={{ marginBottom:60 }}
        >
          <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:16 }}>
            <span className="label" style={{
              background:"var(--ink)", color:"var(--yellow)",
              padding:"4px 14px", borderRadius:6, border:"2px solid var(--ink)",
              boxShadow:"2px 2px 0 var(--yellow)",
            }}>
              WHY AISANCE
            </span>
          </div>
          <h2 className="display-lg" style={{ maxWidth:800 }}>
            NOT JUST NAVIGATION.
            <br/>
            <span style={{
              WebkitTextStroke:"3px var(--ink)",
              WebkitTextFillColor:"transparent",
              color:"transparent",
            }}>
              INFRASTRUCTURE
            </span>
            <br/>
            INTELLIGENCE.
          </h2>
        </motion.div>

        {/* Module cards grid */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(300px, 1fr))", gap:20 }}>
          {modules.map((m, i) => (
            <motion.div
              key={m.title}
              initial={{ opacity:0, y:40, rotate: i%2===0?-1:1 }}
              animate={inView?{ opacity:1, y:0, rotate:0 }:{}}
              transition={{ delay:0.15+i*0.15, type:"spring", stiffness:100, damping:14 }}
              whileHover={{ y:-8, rotate:-1.5, boxShadow:"8px 8px 0 #0A0A0A" }}
              className="retro-window"
              style={{ cursor:"pointer" }}
            >
              <div className="retro-window-bar" style={{ background:m.color }}>
                <div className="win-btn red"/>
                <div className="win-btn yellow"/>
                <div className="win-btn green"/>
                <span className="title">{m.title}</span>
              </div>
              <div style={{ padding:24, background:m.bg }}>
                {/* Tag */}
                <div style={{
                  display:"inline-block", padding:"3px 10px",
                  fontFamily:"var(--font-mono)", fontSize:"0.58rem", fontWeight:700,
                  background:m.color, color: m.color==="#89FC00"?"var(--ink)":"#fff",
                  borderRadius:6, marginBottom:16,
                }}>
                  {m.tag}
                </div>

                {/* Icon */}
                <div style={{
                  width:56, height:56,
                  border:`3px solid ${m.color}`,
                  borderRadius:12,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:"2rem", color:m.color,
                  background:"#fff",
                  boxShadow:`4px 4px 0 ${m.color}`,
                  marginBottom:16,
                }}>
                  {m.icon}
                </div>

                <h3 style={{
                  fontFamily:"var(--font-sans)", fontWeight:700,
                  fontSize:"1.15rem", letterSpacing:"-0.025em",
                  color:"var(--ink)", marginBottom:6,
                }}>
                  {m.subtitle}
                </h3>
                <p style={{
                  fontSize:"0.82rem", lineHeight:1.68,
                  color:"#444", fontFamily:"var(--font-mono)",
                }}>
                  {m.body}
                </p>

                {/* Animated progress */}
                <div style={{ marginTop:20 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", fontFamily:"var(--font-mono)", fontSize:"0.58rem", marginBottom:6 }}>
                    <span>SYSTEM HEALTH</span>
                    <span style={{ color:m.color }}>OPTIMAL</span>
                  </div>
                  <div className="retro-progress">
                    <div className="retro-progress-fill" style={{
                      width: inView ? (i===0?"88%":i===1?"95%":"99%") : "0%",
                      background: m.color,
                      transition:`width ${1+i*0.2}s cubic-bezier(0.22,1,0.36,1)`,
                    }} />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
