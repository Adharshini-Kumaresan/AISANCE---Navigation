"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/auth-context";

type Stage = "idle" | "loading" | "success" | "error";

export default function LoginPage() {
  const router = useRouter();
  const { login, user, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [stage, setStage] = useState<Stage>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const ADMIN_EMAIL = "aisancenav@aisance.in";

  // Only redirect users who already have an active session (e.g. they navigated back to /login after logging in)
  // Do NOT redirect unauthenticated users — they should be able to use the login form freely
  useEffect(() => {
    if (!loading && user) {
      // Admin goes to the map dashboard; others go to their waitlist confirmation page
      if (user.email === ADMIN_EMAIL) {
        router.replace("/dashboard");
      } else {
        router.replace("/waitlist");
      }
    }
    // Intentionally no redirect when user is null — let them see the login form
  }, [user, loading, router]);


  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setStage("loading");
    setErrorMsg("");
    try {
      await login(email, password);
      setStage("success");
      // Admin email goes to the map dashboard; everyone else goes to their waitlist page
      const destination = email.trim().toLowerCase() === ADMIN_EMAIL ? "/dashboard" : "/waitlist";
      setTimeout(() => router.push(destination), 1400);
    } catch (err: unknown) {
      const code = (err as { code?: string }).code ?? "";
      if (code === "auth/user-not-found" || code === "auth/invalid-credential") {
        setErrorMsg("NO_ACCOUNT_FOUND — Redirecting to signup...");
        setStage("error");
        setTimeout(() => router.push("/signup"), 2000);
      } else if (code === "auth/wrong-password") {
        setErrorMsg("AUTH_FAILED: Incorrect password.");
        setStage("error");
      } else {
        setErrorMsg(`ERROR: ${code || "Unknown authentication failure."}`);
        setStage("error");
      }
    }
  };

  const inputStyle = (focused: boolean): React.CSSProperties => ({
    width: "100%",
    padding: "12px 16px",
    fontFamily: "var(--font-mono)",
    fontSize: "0.82rem",
    background: focused ? "rgba(0,139,248,0.06)" : "rgba(255,255,255,0.6)",
    border: focused ? "2.5px solid var(--blue)" : "2.5px solid var(--ink)",
    borderRadius: 10,
    outline: "none",
    color: "var(--ink)",
    boxShadow: focused ? "3px 3px 0 var(--blue)" : "3px 3px 0 var(--ink)",
    transition: "all 0.15s ease",
  });

  const [focusedField, setFocusedField] = useState<string | null>(null);

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--bg)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "var(--font-sans)",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Grid background */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none",
        backgroundImage: "linear-gradient(rgba(10,10,10,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(10,10,10,0.06) 1px,transparent 1px)",
        backgroundSize: "40px 40px",
      }} />

      {/* Floating decorative blobs */}
      <motion.div animate={{ scale:[1,1.08,1], rotate:[0,5,0] }} transition={{ duration:8, repeat:Infinity }}
        style={{ position:"fixed", top:"10%", right:"8%", width:200, height:200,
          borderRadius:24, border:"3px solid var(--blue)", background:"rgba(0,139,248,0.06)",
          pointerEvents:"none" }} />
      <motion.div animate={{ scale:[1,1.12,1], rotate:[0,-6,0] }} transition={{ duration:10, repeat:Infinity, delay:2 }}
        style={{ position:"fixed", bottom:"12%", left:"6%", width:160, height:160,
          borderRadius:20, border:"3px solid var(--purple)", background:"rgba(206,5,232,0.06)",
          pointerEvents:"none" }} />

      {/* Login Window */}
      <motion.div
        initial={{ opacity:0, y:40, scale:0.92 }}
        animate={{ opacity:1, y:0, scale:1 }}
        transition={{ type:"spring", stiffness:100, damping:16 }}
        style={{
          width: "100%", maxWidth: 460,
          margin: "0 20px",
          border: "3px solid var(--ink)",
          borderRadius: 20,
          boxShadow: "8px 8px 0 var(--ink)",
          overflow: "hidden",
          position: "relative",
          zIndex: 10,
        }}
      >
        {/* Window bar */}
        <div style={{ background:"var(--ink)", padding:"10px 16px", display:"flex", alignItems:"center", gap:8 }}>
          <div style={{ width:12,height:12,borderRadius:"50%",background:"#FF5F57",border:"1.5px solid rgba(255,255,255,0.3)" }}/>
          <div style={{ width:12,height:12,borderRadius:"50%",background:"#FEBC2E",border:"1.5px solid rgba(255,255,255,0.3)" }}/>
          <div style={{ width:12,height:12,borderRadius:"50%",background:"#28C840",border:"1.5px solid rgba(255,255,255,0.3)" }}/>
          <span style={{ fontFamily:"var(--font-mono)", fontSize:"0.68rem", fontWeight:700,
            color:"var(--lime)", letterSpacing:"0.12em", flex:1, textAlign:"center" }}>
            AISANCE_AUTH.exe // LOGIN
          </span>
        </div>

        {/* Body */}
        <div style={{ background:"var(--bg)", padding:"36px 32px 32px" }}>
          {/* Logo */}
          <div style={{ textAlign:"center", marginBottom:28 }}>
            <div style={{ display:"inline-flex", alignItems:"center", gap:10,
              padding:"7px 18px", border:"2.5px solid var(--ink)", borderRadius:10,
              background:"var(--ink)", boxShadow:"3px 3px 0 var(--lime)", marginBottom:16 }}>
              <div style={{ width:16,height:16,borderRadius:"50%",border:"2px solid var(--lime)",
                display:"flex",alignItems:"center",justifyContent:"center" }}>
                <div style={{ width:5,height:5,borderRadius:"50%",background:"var(--lime)" }}/>
              </div>
              <span style={{ fontFamily:"var(--font-mono)",fontWeight:700,fontSize:"0.82rem",
                letterSpacing:"0.1em",color:"var(--lime)" }}>
                AISANCE<span style={{ color:"var(--yellow)" }}>NAV</span>
              </span>
            </div>
            <h1 style={{ fontFamily:"var(--font-sans)",fontWeight:700,fontSize:"1.5rem",
              letterSpacing:"-0.03em",color:"var(--ink)",marginBottom:4 }}>
              SYSTEM LOGIN
            </h1>
            <p style={{ fontFamily:"var(--font-mono)",fontSize:"0.68rem",color:"#888",letterSpacing:"0.08em" }}>
              ENTER CREDENTIALS TO ACCESS PLATFORM
            </p>
          </div>

          {/* Status messages */}
          <AnimatePresence>
            {stage === "success" && (
              <motion.div initial={{ opacity:0,y:-8 }} animate={{ opacity:1,y:0 }} exit={{ opacity:0 }}
                style={{ background:"rgba(137,252,0,0.12)", border:"2px solid var(--lime)",
                  borderRadius:10, padding:"10px 14px", marginBottom:20,
                  fontFamily:"var(--font-mono)", fontSize:"0.68rem", fontWeight:700,
                  color:"#1a8a00", boxShadow:"2px 2px 0 var(--lime)" }}>
                ✓ AUTHENTICATION SUCCESSFUL — {email.trim().toLowerCase() === ADMIN_EMAIL ? "LAUNCHING MAP NAVIGATION..." : "REDIRECTING TO ACCOUNT SETUP..."}
              </motion.div>
            )}
            {stage === "error" && (
              <motion.div initial={{ opacity:0,y:-8 }} animate={{ opacity:1,y:0 }} exit={{ opacity:0 }}
                style={{ background:"rgba(220,0,115,0.08)", border:"2px solid var(--pink)",
                  borderRadius:10, padding:"10px 14px", marginBottom:20,
                  fontFamily:"var(--font-mono)", fontSize:"0.68rem", fontWeight:700,
                  color:"var(--pink)", boxShadow:"2px 2px 0 var(--pink)" }}>
                ⚠ {errorMsg}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleLogin} style={{ display:"flex", flexDirection:"column", gap:16 }}>
            <div>
              <label style={{ fontFamily:"var(--font-mono)",fontSize:"0.6rem",fontWeight:700,
                letterSpacing:"0.15em",color:"#888",display:"block",marginBottom:6 }}>
                EMAIL_ADDRESS
              </label>
              <input type="email" required value={email}
                onChange={e=>setEmail(e.target.value)}
                onFocus={()=>setFocusedField("email")}
                onBlur={()=>setFocusedField(null)}
                placeholder="your@email.com"
                style={inputStyle(focusedField==="email")} />
            </div>
            <div>
              <label style={{ fontFamily:"var(--font-mono)",fontSize:"0.6rem",fontWeight:700,
                letterSpacing:"0.15em",color:"#888",display:"block",marginBottom:6 }}>
                PASSWORD
              </label>
              <input type="password" required value={password}
                onChange={e=>setPassword(e.target.value)}
                onFocus={()=>setFocusedField("pass")}
                onBlur={()=>setFocusedField(null)}
                placeholder="••••••••"
                style={inputStyle(focusedField==="pass")} />
            </div>

            <button type="submit" disabled={stage==="loading" || stage==="success"}
              style={{
                width:"100%", padding:"13px",
                fontFamily:"var(--font-mono)", fontWeight:700, fontSize:"0.82rem",
                letterSpacing:"0.1em", textTransform:"uppercase",
                background: stage==="success" ? "var(--lime)" : "var(--ink)",
                color: stage==="success" ? "var(--ink)" : "#fff",
                border:"2.5px solid var(--ink)", borderRadius:10,
                boxShadow: stage==="loading" ? "1px 1px 0 var(--ink)" : "4px 4px 0 var(--ink)",
                transform: stage==="loading" ? "translate(3px,3px)" : "none",
                cursor: stage==="loading" ? "not-allowed" : "pointer",
                transition:"all 0.12s ease",
              }}>
              {stage==="loading" ? "AUTHENTICATING..." : stage==="success" ? "✓ ACCESS GRANTED" : "INITIATE LOGIN →"}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display:"flex",alignItems:"center",gap:12,margin:"20px 0" }}>
            <div style={{ flex:1,height:1,background:"rgba(0,0,0,0.1)" }}/>
            <span style={{ fontFamily:"var(--font-mono)",fontSize:"0.6rem",color:"#aaa",letterSpacing:"0.1em" }}>OR</span>
            <div style={{ flex:1,height:1,background:"rgba(0,0,0,0.1)" }}/>
          </div>

          <div style={{ textAlign:"center" }}>
            <p style={{ fontFamily:"var(--font-mono)",fontSize:"0.7rem",color:"#888",marginBottom:12 }}>
              NO ACCOUNT REGISTERED?
            </p>
            <a href="/signup" style={{
              display:"inline-flex", alignItems:"center", gap:8,
              padding:"10px 22px", fontFamily:"var(--font-mono)", fontWeight:700,
              fontSize:"0.75rem", letterSpacing:"0.1em",
              border:"2.5px solid var(--blue)", borderRadius:10,
              background:"rgba(0,139,248,0.08)", color:"var(--blue)",
              boxShadow:"3px 3px 0 var(--blue)", textDecoration:"none",
              transition:"all 0.15s ease",
            }}
            onMouseEnter={e=>{(e.currentTarget as HTMLElement).style.background="var(--blue)";(e.currentTarget as HTMLElement).style.color="#fff";}}
            onMouseLeave={e=>{(e.currentTarget as HTMLElement).style.background="rgba(0,139,248,0.08)";(e.currentTarget as HTMLElement).style.color="var(--blue)";}}>
              CREATE NEW ACCOUNT →
            </a>
          </div>

          <div style={{ textAlign:"center",marginTop:20 }}>
            <a href="/" style={{ fontFamily:"var(--font-mono)",fontSize:"0.62rem",color:"#aaa",textDecoration:"none",letterSpacing:"0.08em" }}>
              ← BACK TO AISANCE.NAV
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
