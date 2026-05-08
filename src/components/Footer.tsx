"use client";

const cols = [
  {
    title: "PLATFORM",
    links: ["Product","Technology","Network Map","Pilot Program"],
  },
  {
    title: "COMPANY",
    links: ["About","Research","Partners","Contact"],
  },
  {
    title: "CONNECT",
    links: ["Twitter / X","LinkedIn","GitHub","Press Kit"],
  },
];

export default function Footer() {
  return (
    <footer style={{
      borderTop:"3px solid var(--ink)",
      padding:"56px 0 32px",
      position:"relative",
      zIndex:2,
      background:"var(--ink)",
    }}>
      <div className="container">
        {/* Top */}
        <div style={{
          display:"flex", justifyContent:"space-between", alignItems:"flex-start",
          marginBottom:48, flexWrap:"wrap", gap:32,
        }}>
          {/* Brand */}
          <div style={{ maxWidth:280 }}>
            <div style={{
              display:"inline-flex", alignItems:"center", gap:10,
              padding:"7px 16px",
              border:"2.5px solid var(--lime)",
              borderRadius:10,
              background:"#0A0A0A",
              boxShadow:"3px 3px 0 var(--lime)",
              marginBottom:16,
            }}>
              <div style={{ width:16, height:16, borderRadius:"50%", border:"2px solid var(--lime)", display:"flex",alignItems:"center",justifyContent:"center" }}>
                <div style={{ width:5, height:5, borderRadius:"50%", background:"var(--lime)" }}/>
              </div>
              <span style={{ fontFamily:"var(--font-mono)", fontWeight:700, fontSize:"0.82rem", letterSpacing:"0.1em", color:"var(--lime)" }}>
                AISANCE<span style={{ color:"var(--yellow)" }}>NAV</span>
              </span>
            </div>
            <p style={{ fontFamily:"var(--font-mono)", fontSize:"0.75rem", color:"rgba(255,255,255,0.35)", lineHeight:1.7 }}>
              AI-powered self-healing hazard navigation. Predicting road discomfort before it reaches you.
            </p>
          </div>

          {/* Link columns */}
          <div style={{ display:"flex", gap:48, flexWrap:"wrap" }}>
            {cols.map(col=>(
              <div key={col.title}>
                <div className="label" style={{ color:"rgba(255,255,255,0.3)", marginBottom:14, fontSize:"0.58rem" }}>
                  {col.title}
                </div>
                {col.links.map(l=>(
                  <a key={l} href="#" style={{
                    display:"block", fontFamily:"var(--font-mono)", fontSize:"0.75rem",
                    color:"rgba(255,255,255,0.55)", textDecoration:"none",
                    marginBottom:10, transition:"color 0.2s ease",
                  }}
                  onMouseEnter={e=>(e.currentTarget.style.color="var(--lime)")}
                  onMouseLeave={e=>(e.currentTarget.style.color="rgba(255,255,255,0.55)")}
                  >
                    {l}
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div style={{ height:1, background:"rgba(255,255,255,0.08)", marginBottom:24 }}/>

        {/* Bottom */}
        <div style={{
          display:"flex", justifyContent:"space-between", alignItems:"center",
          flexWrap:"wrap", gap:12,
        }}>
          <p style={{ fontFamily:"var(--font-mono)", fontSize:"0.68rem", color:"rgba(255,255,255,0.25)" }}>
            © 2026 AISANCE Navigation. All rights reserved.
          </p>
          <div style={{ display:"flex", alignItems:"center", gap:6, fontFamily:"var(--font-mono)", fontSize:"0.65rem", color:"rgba(255,255,255,0.25)" }}>
            <span style={{ width:6, height:6, borderRadius:"50%", background:"var(--lime)", display:"inline-block", animation:"blink 1.2s step-end infinite" }}/>
            All systems operational
          </div>
          <div style={{ display:"flex", gap:8 }}>
            {["X","LI","GH"].map(s=>(
              <a key={s} href="#" style={{
                width:32, height:32, borderRadius:8,
                border:"1.5px solid rgba(255,255,255,0.12)",
                display:"flex", alignItems:"center", justifyContent:"center",
                fontFamily:"var(--font-mono)", fontSize:"0.6rem", fontWeight:700,
                color:"rgba(255,255,255,0.4)", textDecoration:"none",
                transition:"all 0.2s ease",
              }}
              onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.borderColor="var(--lime)";(e.currentTarget as HTMLElement).style.color="var(--lime)";}}
              onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.borderColor="rgba(255,255,255,0.12)";(e.currentTarget as HTMLElement).style.color="rgba(255,255,255,0.4)";}}
              >
                {s}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
