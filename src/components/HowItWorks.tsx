"use client";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const steps = [
  { num:"01", title:"Discomfort Detected", body:"Onboard IMU captures WRMS spikes. The AISANCE pipeline receives raw vibration data.", col:"#CE05E8", icon:"⟁" },
  { num:"02", title:"Hazard Validated",    body:"AI cross-references speed, location, and vibration signature to confirm a road hazard event.", col:"#008BF8", icon:"◈" },
  { num:"03", title:"Vehicles Warned",     body:"V2V broadcast reaches all connected vehicles within 50 meters — before they arrive at the hazard.", col:"#F5B700", icon:"◎" },
  { num:"04", title:"Map Self-Heals",      body:"Digital road twin updates. The hazard is weighted, logged, and integrated into future intelligent routing.", col:"#89FC00", icon:"◉" },
];

export default function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once:true, margin:"-10%" });

  return (
    <section id="how-it-works" className="section" ref={ref} style={{ background:"#E4DFD3" }}>
      <div className="container">
        {/* Header */}
        <motion.div
          initial={{ opacity:0, y:24 }} animate={inView?{opacity:1,y:0}:{}}
          transition={{ duration:0.6 }}
          style={{ textAlign:"center", marginBottom:64 }}
        >
          <div style={{ display:"inline-flex", alignItems:"center", gap:8,
            border:"2.5px solid var(--ink)", borderRadius:8, padding:"4px 16px",
            fontFamily:"var(--font-mono)", fontSize:"0.65rem", fontWeight:700,
            background:"var(--ink)", color:"var(--lime)",
            boxShadow:"3px 3px 0 var(--lime)", marginBottom:20,
          }}>
            HOW IT WORKS
          </div>
          <h2 className="display-md">Four steps to <br/>
            <span style={{ color:"var(--blue)" }}>self-healing roads.</span>
          </h2>
        </motion.div>

        {/* Step nodes */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(240px, 1fr))", gap:0 }}>
          {steps.map((step, i) => (
            <div key={step.num} style={{ position:"relative", display:"flex", flexDirection:"column" }}>
              {/* Connector line */}
              {i < steps.length - 1 && (
                <motion.div
                  initial={{ scaleX:0 }} animate={inView?{ scaleX:1 }:{}}
                  transition={{ delay:0.4+i*0.2, duration:0.6 }}
                  style={{
                    position:"absolute", top:36, right:"-1px",
                    width:"calc(100% + 2px)", height:3,
                    background:`linear-gradient(90deg, ${step.col}, ${steps[i+1].col})`,
                    transformOrigin:"left", zIndex:1,
                  }}
                />
              )}

              {/* Flowing particle */}
              {i < steps.length - 1 && inView && (
                <motion.div
                  animate={{ x:["0%","100%"], opacity:[0,1,1,0] }}
                  transition={{ duration:1.8, delay:1+i*0.4, repeat:Infinity, repeatDelay:0.8 }}
                  style={{
                    position:"absolute", top:29, right:0,
                    width:16, height:16, borderRadius:"50%",
                    background:step.col, border:"2px solid var(--ink)",
                    zIndex:2,
                  }}
                />
              )}

              <motion.div
                initial={{ opacity:0, y:36, scale:0.92 }}
                animate={inView?{ opacity:1, y:0, scale:1 }:{}}
                transition={{ delay:0.1+i*0.14, type:"spring", stiffness:100, damping:14 }}
                className="retro-window float-widget"
                style={{
                  margin: i < steps.length-1 ? "0 16px 0 0" : "0",
                  flex:1,
                  animationDelay:`${i*0.4}s`,
                }}
                whileHover={{ scale:1.04, rotate:-1.5, zIndex:10 }}
              >
                <div className="retro-window-bar" style={{ background:step.col }}>
                  <div className="win-btn red"/>
                  <div className="win-btn yellow"/>
                  <div className="win-btn green"/>
                  <span className="title">STEP_{step.num}</span>
                </div>
                <div style={{ padding:20, position:"relative" }}>
                  {/* Big number bg */}
                  <div style={{
                    position:"absolute", top:-8, right:8,
                    fontFamily:"var(--font-mono)", fontWeight:800,
                    fontSize:"4.5rem", color:"rgba(0,0,0,0.05)",
                    lineHeight:1, userSelect:"none", letterSpacing:"-0.05em",
                  }}>
                    {step.num}
                  </div>

                  <div style={{
                    width:52, height:52, borderRadius:12,
                    border:`3px solid ${step.col}`,
                    background: step.col === "#89FC00" ? "var(--lime)" : step.col === "#F5B700" ? "var(--yellow)" : "#fff",
                    display:"flex", alignItems:"center", justifyContent:"center",
                    fontSize:"1.6rem", color:step.col==="#F5B700"||step.col==="#89FC00"?"var(--ink)":step.col,
                    boxShadow:`4px 4px 0 ${step.col}`,
                    marginBottom:14,
                  }}>
                    {step.icon}
                  </div>

                  <h3 style={{
                    fontFamily:"var(--font-sans)", fontWeight:700,
                    fontSize:"1rem", letterSpacing:"-0.02em",
                    color:"var(--ink)", marginBottom:8,
                  }}>
                    {step.title}
                  </h3>
                  <p style={{
                    fontFamily:"var(--font-mono)", fontSize:"0.76rem",
                    lineHeight:1.65, color:"#555",
                  }}>
                    {step.body}
                  </p>
                </div>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
