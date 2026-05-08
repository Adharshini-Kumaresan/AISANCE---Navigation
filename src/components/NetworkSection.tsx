"use client";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";

export default function NetworkSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once:true, margin:"-10%" });

  const vehicles = [
    { cx:400, cy:220, primary:true  },
    { cx:160, cy:120, primary:false },
    { cx:640, cy:110, primary:false },
    { cx:100, cy:310, primary:false },
    { cx:700, cy:330, primary:false },
    { cx:270, cy:370, primary:false },
    { cx:530, cy:360, primary:false },
    { cx:310, cy:80,  primary:false },
  ];

  const connections = [[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[1,7],[2,7],[1,2],[3,5],[4,6]];
  const colors = ["#CE05E8","#008BF8","#89FC00","#F5B700","#DC0073","#CE05E8","#008BF8","#89FC00"];

  return (
    <section id="network" className="section" ref={ref}>
      <div style={{ background:"#0A0A14", borderTop:"3px solid #0A0A0A", borderBottom:"3px solid #0A0A0A" }}>
        <div className="container" style={{ paddingTop:80, paddingBottom:80 }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:60, alignItems:"center" }}>

            {/* Left text */}
            <motion.div
              initial={{ opacity:0, x:-32 }} animate={inView?{opacity:1,x:0}:{}}
              transition={{ duration:0.7 }}
            >
              <div style={{ display:"inline-flex", gap:8, marginBottom:20 }}>
                <span className="label" style={{ color:"var(--lime)", border:"1px solid rgba(137,252,0,0.3)", padding:"4px 12px", borderRadius:6 }}>
                  LIVE SAFETY NETWORK
                </span>
              </div>

              <h2 className="display-md" style={{ color:"#fff", marginBottom:24, lineHeight:"1.0" }}>
                Every passing vehicle{" "}
                <span style={{ color:"var(--lime)" }}>strengthens</span>{" "}
                the network.
              </h2>

              <p style={{
                fontFamily:"var(--font-mono)", fontSize:"0.82rem",
                lineHeight:1.75, color:"rgba(255,255,255,0.5)",
                maxWidth:400, marginBottom:36,
              }}>
                AISANCE creates a distributed vehicle mesh — every device
                contributes hazard data and receives protection from the
                collective intelligence of the entire fleet.
              </p>

              {/* Retro stats chips */}
              <div style={{ display:"flex", gap:16, flexWrap:"wrap" }}>
                {[
                  { val:"50m",  lbl:"Alert Range",     col:"var(--lime)" },
                  { val:"< 2s", lbl:"Latency",         col:"var(--blue)" },
                  { val:"∞",    lbl:"Network Growth",  col:"var(--purple)" },
                ].map(s=>(
                  <motion.div key={s.lbl}
                    whileHover={{ scale:1.06, rotate:-2 }}
                    style={{
                      padding:"12px 18px",
                      border:`2.5px solid ${s.col}`,
                      borderRadius:12,
                      background:`${s.col}15`,
                      boxShadow:`3px 3px 0 ${s.col}`,
                    }}
                  >
                    <div style={{
                      fontFamily:"var(--font-mono)", fontWeight:800,
                      fontSize:"2rem", color:s.col,
                      letterSpacing:"-0.04em", lineHeight:1,
                    }}>
                      {s.val}
                    </div>
                    <div style={{ fontFamily:"var(--font-mono)", fontSize:"0.6rem", color:"rgba(255,255,255,0.4)", marginTop:4 }}>
                      {s.lbl}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Right: Network SVG */}
            <motion.div
              initial={{ opacity:0, scale:0.94 }} animate={inView?{opacity:1,scale:1}:{}}
              transition={{ delay:0.2, duration:0.8 }}
              style={{ borderRadius:20, border:"2.5px solid rgba(137,252,0,0.2)", overflow:"hidden", background:"#080810" }}
            >
              <svg viewBox="0 0 800 480" width="100%" style={{ display:"block" }}>
                {/* Connections */}
                {connections.map(([a,b],i)=>(
                  <motion.line
                    key={i}
                    x1={vehicles[a].cx} y1={vehicles[a].cy}
                    x2={vehicles[b].cx} y2={vehicles[b].cy}
                    stroke={colors[i % colors.length]}
                    strokeWidth={1.5} strokeOpacity={0.25}
                    initial={{ pathLength:0 }} animate={inView?{pathLength:1}:{}}
                    transition={{ delay:0.3+i*0.08, duration:0.7 }}
                  />
                ))}

                {/* Pulse rings around center */}
                {[50,80,115].map((r,i)=>(
                  <motion.circle key={r}
                    cx={vehicles[0].cx} cy={vehicles[0].cy} r={r}
                    fill="none" stroke="rgba(137,252,0,0.12)" strokeWidth={1.5}
                    initial={{ scale:0 }}
                    animate={inView?{ scale:1, opacity:[0,0.8,0] }:{}}
                    transition={{ delay:0.8+i*0.3, duration:2.5, repeat:Infinity, repeatDelay:0.4 }}
                  />
                ))}

                {/* Vehicles */}
                {vehicles.map((v,i)=>(
                  <g key={i}>
                    <circle cx={v.cx} cy={v.cy} r={v.primary?30:18} fill={colors[i%colors.length]} opacity={0.08} />
                    <motion.rect
                      x={v.cx-8} y={v.cy-5}
                      width={v.primary?18:12} height={v.primary?12:8} rx={2}
                      fill={colors[i%colors.length]}
                      initial={{ scale:0 }}
                      animate={inView?{ scale:1 }:{}}
                      transition={{ delay:0.5+i*0.08, type:"spring", stiffness:300 }}
                    />
                  </g>
                ))}

                {/* Moving data packets */}
                {connections.slice(0,5).map(([a,b],i)=>(
                  <motion.circle key={`pk-${i}`}
                    r={4} fill={colors[i%colors.length]}
                    initial={{ cx:vehicles[a].cx, cy:vehicles[a].cy, opacity:0 }}
                    animate={inView?{
                      cx:[vehicles[a].cx, vehicles[b].cx],
                      cy:[vehicles[a].cy, vehicles[b].cy],
                      opacity:[0,1,1,0],
                    }:{}}
                    transition={{ delay:1.5+i*0.6, duration:1.4, repeat:Infinity, repeatDelay:2 }}
                  />
                ))}
              </svg>
            </motion.div>
          </div>
        </div>
      </div>

      <style>{`
        @media(max-width:768px){
          #network .container > div { grid-template-columns: 1fr !important; gap: 40px !important; }
        }
      `}</style>
    </section>
  );
}
