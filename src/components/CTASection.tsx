"use client";
import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export default function CTASection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once:true, margin:"-10%" });
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 900));
    setLoading(false);
    setSubmitted(true);
  };

  return (
    <section id="cta" className="section" ref={ref}>
      <div className="container">
        {/* Cinematic background block */}
        <motion.div
          initial={{ opacity:0, y:40, scale:0.97 }}
          animate={inView?{opacity:1,y:0,scale:1}:{}}
          transition={{ duration:0.8, ease:[0.22,1,0.36,1] }}
          style={{
            position:"relative",
            overflow:"hidden",
            border:"3.5px solid var(--ink)",
            borderRadius:24,
            boxShadow:"8px 8px 0 var(--ink), 0 0 60px rgba(206,5,232,0.15)",
          }}
        >
          {/* Title bar */}
          <div style={{
            background:"var(--ink)",
            padding:"10px 20px",
            display:"flex", alignItems:"center", gap:8,
          }}>
            <div className="win-btn red"/>
            <div className="win-btn yellow"/>
            <div className="win-btn green"/>
            <span style={{
              fontFamily:"var(--font-mono)", fontWeight:700, fontSize:"0.7rem",
              color:"var(--lime)", letterSpacing:"0.12em", flex:1, textAlign:"center",
            }}>
              AISANCE_WAITLIST.join // SPOTS REMAINING: LIMITED
            </span>
          </div>

          {/* Content */}
          <div style={{
            padding:"clamp(48px,8vw,96px) clamp(32px,6vw,72px)",
            background:"var(--bg)",
            textAlign:"center",
            position:"relative",
            overflow:"hidden",
          }}>
            {/* Big BG text */}
            <div style={{
              position:"absolute", top:-20, left:"50%", transform:"translateX(-50%)",
              fontFamily:"var(--font-mono)", fontWeight:900,
              fontSize:"clamp(6rem,18vw,16rem)",
              color:"rgba(0,0,0,0.04)", whiteSpace:"nowrap",
              letterSpacing:"-0.05em", userSelect:"none", lineHeight:1,
              pointerEvents:"none",
            }}>
              JOIN
            </div>

            <div style={{ position:"relative", zIndex:1 }}>
              {/* Label */}
              <div style={{ display:"flex", justifyContent:"center", marginBottom:24 }}>
                <div style={{
                  display:"inline-flex", gap:8, alignItems:"center",
                  padding:"6px 16px",
                  border:"2.5px solid var(--crimson)",
                  borderRadius:999,
                  background:`rgba(232,0,61,0.08)`,
                  fontFamily:"var(--font-mono)", fontSize:"0.65rem", fontWeight:700,
                  color:"var(--crimson)",
                  boxShadow:"2px 2px 0 var(--crimson)",
                }}>
                  <span className="blink-dot" style={{ background:"var(--crimson)" }}/>
                  FINAL CALL — LIMITED EARLY ACCESS
                </div>
              </div>

              {/* Headline */}
              <h2 className="display-lg" style={{ marginBottom:20, lineHeight:"0.92" }}>
                THE FUTURE OF
                <br/>
                ROAD SAFETY IS
                <br/>
                <span style={{
                  display:"inline-block",
                  background:"var(--purple)",
                  color:"#fff",
                  padding:"0 20px 8px",
                  borderRadius:10,
                  border:"3px solid var(--ink)",
                  boxShadow:"5px 5px 0 var(--ink)",
                  fontStyle:"italic",
                  marginTop:8,
                }}>
                  PREDICTIVE.
                </span>
              </h2>

              <p style={{
                fontFamily:"var(--font-mono)", fontSize:"0.88rem",
                color:"#555", maxWidth:500, margin:"0 auto 48px",
                lineHeight:1.7,
              }}>
                Join AISANCE Navigation before public release.
                Get early access to the platform that rewrites road safety
                for the age of connected mobility.
              </p>

              {/* Form */}
              <AnimatePresence mode="wait">
                {!submitted ? (
                  <motion.form key="form" onSubmit={handleSubmit}
                    initial={{ opacity:1 }} exit={{ opacity:0, y:-20 }}
                    style={{
                      display:"flex", gap:10, maxWidth:500,
                      margin:"0 auto 32px", flexWrap:"wrap", justifyContent:"center",
                    }}
                  >
                    <input
                      type="email" required value={email}
                      onChange={e=>setEmail(e.target.value)}
                      placeholder="your@email.com"
                      style={{
                        flex:1, minWidth:220,
                        padding:"13px 18px",
                        fontFamily:"var(--font-mono)",
                        fontSize:"0.82rem",
                        border:"2.5px solid var(--ink)",
                        borderRadius:10,
                        background:"#fff",
                        outline:"none",
                        boxShadow:"3px 3px 0 var(--ink)",
                        transition:"box-shadow 0.15s ease",
                      }}
                      onFocus={e=>{(e.target as HTMLElement).style.boxShadow="3px 3px 0 var(--purple)";(e.target as HTMLElement).style.borderColor="var(--purple)";}}
                      onBlur={e=>{(e.target as HTMLElement).style.boxShadow="3px 3px 0 var(--ink)";(e.target as HTMLElement).style.borderColor="var(--ink)";}}
                    />
                    <button type="submit"
                      className="btn-retro purple"
                      disabled={loading}
                      style={{ opacity:loading?0.7:1 }}
                    >
                      {loading ? "JOINING..." : "JOIN THE WAITLIST"}
                      {!loading && <ArrowRight size={15}/>}
                    </button>
                  </motion.form>
                ) : (
                  <motion.div key="success"
                    initial={{ opacity:0, scale:0.85, y:10 }}
                    animate={{ opacity:1, scale:1, y:0 }}
                    transition={{ type:"spring", stiffness:120 }}
                    style={{
                      display:"flex", alignItems:"center", justifyContent:"center",
                      gap:10, padding:"16px 28px",
                      border:"2.5px solid var(--lime)",
                      borderRadius:12, background:"rgba(137,252,0,0.1)",
                      maxWidth:420, margin:"0 auto 32px",
                      boxShadow:"4px 4px 0 var(--lime)",
                    }}
                  >
                    <CheckCircle2 size={20} color="var(--lime)"/>
                    <span style={{ fontFamily:"var(--font-mono)", fontWeight:700, fontSize:"0.82rem" }}>
                      {"You're on the list — we'll be in touch."}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Trust badges */}
              <div style={{ display:"flex", gap:20, justifyContent:"center", flexWrap:"wrap" }}>
                {["No credit card","Early pricing","Cancel anytime"].map(t=>(
                  <div key={t} style={{ display:"flex", alignItems:"center", gap:6,
                    fontFamily:"var(--font-mono)", fontSize:"0.7rem", color:"#777" }}>
                    <span style={{ color:"var(--lime)", fontSize:"1rem" }}>✓</span>
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
