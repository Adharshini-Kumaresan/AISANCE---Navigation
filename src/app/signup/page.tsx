"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/auth-context";

const VEHICLE_TYPES = ["Sedan","SUV","Motorcycle","Truck","EV","Hatchback"];

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();

  const [step, setStep] = useState(1);
  const [stage, setStage] = useState<"idle"|"loading"|"success"|"error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  // Step 1
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  // Step 2
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [vehicleType, setVehicleType] = useState("Sedan");

  const [focusedField, setFocusedField] = useState<string|null>(null);

  const inputStyle = (id: string): React.CSSProperties => ({
    width:"100%", padding:"12px 16px",
    fontFamily:"var(--font-mono)", fontSize:"0.82rem",
    background: focusedField===id ? "rgba(137,252,0,0.06)" : "rgba(255,255,255,0.6)",
    border: focusedField===id ? "2.5px solid var(--lime)" : "2.5px solid var(--ink)",
    borderRadius:10, outline:"none", color:"var(--ink)",
    boxShadow: focusedField===id ? "3px 3px 0 var(--lime)" : "3px 3px 0 var(--ink)",
    transition:"all 0.15s ease",
  });

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPass) { setErrorMsg("PASSWORDS DO NOT MATCH"); setStage("error"); return; }
    if (password.length < 6) { setErrorMsg("PASSWORD TOO SHORT — MINIMUM 6 CHARACTERS"); setStage("error"); return; }
    setStage("idle"); setErrorMsg("");
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStage("loading");
    try {
      await signup(email, password, fullName, { brand, model, type: vehicleType });
      setStage("success");
      // All new users go to the waitlist page after account creation
      setTimeout(() => router.push("/waitlist"), 1600);
    } catch (err: unknown) {
      const code = (err as {code?:string}).code ?? "";
      setErrorMsg(code === "auth/email-already-in-use"
        ? "EMAIL ALREADY REGISTERED — Please login instead."
        : `SIGNUP ERROR: ${code}`);
      setStage("error");
    }
  };

  const labelStyle: React.CSSProperties = {
    fontFamily:"var(--font-mono)", fontSize:"0.6rem", fontWeight:700,
    letterSpacing:"0.15em", color:"#888", display:"block", marginBottom:6,
  };

  return (
    <div style={{
      minHeight:"100vh", background:"var(--bg)",
      display:"flex", alignItems:"center", justifyContent:"center",
      fontFamily:"var(--font-sans)", position:"relative", overflow:"hidden",
    }}>
      {/* Grid BG */}
      <div style={{ position:"fixed",inset:0,pointerEvents:"none",
        backgroundImage:"linear-gradient(rgba(10,10,10,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(10,10,10,0.06) 1px,transparent 1px)",
        backgroundSize:"40px 40px" }} />

      {/* Decorative shapes */}
      <motion.div animate={{ rotate:[0,360] }} transition={{ duration:30,repeat:Infinity,ease:"linear" }}
        style={{ position:"fixed",top:"5%",left:"5%",width:180,height:180,
          border:"3px solid var(--lime)",borderRadius:24,pointerEvents:"none",opacity:0.3 }}/>
      <motion.div animate={{ rotate:[0,-360] }} transition={{ duration:25,repeat:Infinity,ease:"linear" }}
        style={{ position:"fixed",bottom:"8%",right:"5%",width:140,height:140,
          border:"3px solid var(--pink)",borderRadius:"50%",pointerEvents:"none",opacity:0.3 }}/>

      {/* Window */}
      <motion.div
        initial={{ opacity:0,y:40,scale:0.92 }}
        animate={{ opacity:1,y:0,scale:1 }}
        transition={{ type:"spring",stiffness:100,damping:16 }}
        style={{ width:"100%",maxWidth:500,margin:"20px",
          border:"3px solid var(--ink)",borderRadius:20,
          boxShadow:"8px 8px 0 var(--ink)",overflow:"hidden",position:"relative",zIndex:10 }}
      >
        {/* Title bar */}
        <div style={{ background:"var(--ink)",padding:"10px 16px",display:"flex",alignItems:"center",gap:8 }}>
          <div style={{ width:12,height:12,borderRadius:"50%",background:"#FF5F57" }}/>
          <div style={{ width:12,height:12,borderRadius:"50%",background:"#FEBC2E" }}/>
          <div style={{ width:12,height:12,borderRadius:"50%",background:"#28C840" }}/>
          <span style={{ fontFamily:"var(--font-mono)",fontSize:"0.68rem",fontWeight:700,
            color:"var(--lime)",letterSpacing:"0.12em",flex:1,textAlign:"center" }}>
            AISANCE_AUTH.exe // CREATE_ACCOUNT // STEP {step}/2
          </span>
        </div>

        <div style={{ background:"var(--bg)",padding:"32px" }}>
          {/* Step indicators */}
          <div style={{ display:"flex",gap:8,marginBottom:28 }}>
            {[1,2].map(n=>(
              <div key={n} style={{
                flex:1,height:6,borderRadius:3,
                background:n<=step ? "var(--lime)" : "rgba(0,0,0,0.1)",
                border:"1.5px solid var(--ink)",
                transition:"background 0.3s ease",
                boxShadow: n<=step ? "1px 1px 0 var(--ink)" : "none",
              }}/>
            ))}
          </div>

          <AnimatePresence>
            {stage==="error" && (
              <motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0}}
                style={{ background:"rgba(220,0,115,0.08)",border:"2px solid var(--pink)",
                  borderRadius:10,padding:"10px 14px",marginBottom:20,
                  fontFamily:"var(--font-mono)",fontSize:"0.68rem",fontWeight:700,
                  color:"var(--pink)",boxShadow:"2px 2px 0 var(--pink)" }}>
                ⚠ {errorMsg}
              </motion.div>
            )}
            {stage==="success" && (
              <motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0}}
                style={{ background:"rgba(137,252,0,0.12)",border:"2px solid var(--lime)",
                  borderRadius:10,padding:"10px 14px",marginBottom:20,
                  fontFamily:"var(--font-mono)",fontSize:"0.68rem",fontWeight:700,
                  color:"#1a8a00",boxShadow:"2px 2px 0 var(--lime)" }}>
                ✓ ACCOUNT CREATED — JOINING THE WAITLIST...
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {step===1 ? (
              <motion.form key="step1" onSubmit={handleStep1}
                initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-30}}
                style={{ display:"flex",flexDirection:"column",gap:16 }}>

                <div style={{ marginBottom:4 }}>
                  <h2 style={{ fontFamily:"var(--font-sans)",fontWeight:700,fontSize:"1.25rem",
                    letterSpacing:"-0.03em",marginBottom:4 }}>IDENTITY SETUP</h2>
                  <p style={{ fontFamily:"var(--font-mono)",fontSize:"0.65rem",color:"#888" }}>
                    STEP 01 — PERSONAL CREDENTIALS
                  </p>
                </div>

                <div>
                  <label style={labelStyle}>FULL_NAME</label>
                  <input required value={fullName} onChange={e=>setFullName(e.target.value)}
                    onFocus={()=>setFocusedField("name")} onBlur={()=>setFocusedField(null)}
                    placeholder="Your full name" style={inputStyle("name")} />
                </div>
                <div>
                  <label style={labelStyle}>EMAIL_ADDRESS</label>
                  <input type="email" required value={email} onChange={e=>setEmail(e.target.value)}
                    onFocus={()=>setFocusedField("email")} onBlur={()=>setFocusedField(null)}
                    placeholder="your@email.com" style={inputStyle("email")} />
                </div>
                <div>
                  <label style={labelStyle}>PASSWORD</label>
                  <input type="password" required value={password} onChange={e=>setPassword(e.target.value)}
                    onFocus={()=>setFocusedField("pass")} onBlur={()=>setFocusedField(null)}
                    placeholder="Min 6 characters" style={inputStyle("pass")} />
                </div>
                <div>
                  <label style={labelStyle}>CONFIRM_PASSWORD</label>
                  <input type="password" required value={confirmPass} onChange={e=>setConfirmPass(e.target.value)}
                    onFocus={()=>setFocusedField("confirm")} onBlur={()=>setFocusedField(null)}
                    placeholder="Repeat password" style={inputStyle("confirm")} />
                </div>

                <button type="submit" style={{ width:"100%",padding:"13px",
                  fontFamily:"var(--font-mono)",fontWeight:700,fontSize:"0.82rem",
                  letterSpacing:"0.1em",textTransform:"uppercase",
                  background:"var(--ink)",color:"#fff",
                  border:"2.5px solid var(--ink)",borderRadius:10,
                  boxShadow:"4px 4px 0 var(--lime)",cursor:"pointer" }}>
                  NEXT: VEHICLE SETUP →
                </button>
              </motion.form>
            ) : (
              <motion.form key="step2" onSubmit={handleSubmit}
                initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-30}}
                style={{ display:"flex",flexDirection:"column",gap:16 }}>

                <div style={{ marginBottom:4 }}>
                  <h2 style={{ fontFamily:"var(--font-sans)",fontWeight:700,fontSize:"1.25rem",
                    letterSpacing:"-0.03em",marginBottom:4 }}>VEHICLE REGISTRATION</h2>
                  <p style={{ fontFamily:"var(--font-mono)",fontSize:"0.65rem",color:"#888" }}>
                    STEP 02 — VEHICLE INTELLIGENCE SETUP
                  </p>
                </div>

                <div>
                  <label style={labelStyle}>VEHICLE_BRAND</label>
                  <input required value={brand} onChange={e=>setBrand(e.target.value)}
                    onFocus={()=>setFocusedField("brand")} onBlur={()=>setFocusedField(null)}
                    placeholder="e.g. Maruti, Toyota, Honda" style={inputStyle("brand")} />
                </div>
                <div>
                  <label style={labelStyle}>VEHICLE_MODEL</label>
                  <input required value={model} onChange={e=>setModel(e.target.value)}
                    onFocus={()=>setFocusedField("model")} onBlur={()=>setFocusedField(null)}
                    placeholder="e.g. Swift, Innova, Activa" style={inputStyle("model")} />
                </div>
                <div>
                  <label style={labelStyle}>VEHICLE_TYPE</label>
                  <div style={{ display:"flex",flexWrap:"wrap",gap:8 }}>
                    {VEHICLE_TYPES.map(t=>(
                      <button key={t} type="button" onClick={()=>setVehicleType(t)} style={{
                        padding:"8px 16px",fontFamily:"var(--font-mono)",fontWeight:700,
                        fontSize:"0.7rem",letterSpacing:"0.08em",
                        background:vehicleType===t ? "var(--yellow)" : "rgba(255,255,255,0.5)",
                        border:`2px solid ${vehicleType===t?"var(--ink)":"rgba(0,0,0,0.2)"}`,
                        borderRadius:8,cursor:"pointer",color:"var(--ink)",
                        boxShadow:vehicleType===t?"2px 2px 0 var(--ink)":"none",
                        transition:"all 0.15s ease",
                      }}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ display:"flex",gap:10,marginTop:4 }}>
                  <button type="button" onClick={()=>setStep(1)} style={{
                    flex:1,padding:"12px",fontFamily:"var(--font-mono)",fontWeight:700,
                    fontSize:"0.75rem",letterSpacing:"0.08em",
                    background:"transparent",color:"var(--ink)",
                    border:"2.5px solid var(--ink)",borderRadius:10,
                    boxShadow:"3px 3px 0 var(--ink)",cursor:"pointer",
                  }}>
                    ← BACK
                  </button>
                  <button type="submit" disabled={stage==="loading"||stage==="success"} style={{
                    flex:2,padding:"13px",fontFamily:"var(--font-mono)",fontWeight:700,
                    fontSize:"0.82rem",letterSpacing:"0.1em",textTransform:"uppercase",
                    background:stage==="success"?"var(--lime)":"var(--purple)",color:"#fff",
                    border:"2.5px solid var(--ink)",borderRadius:10,
                    boxShadow:stage==="loading"?"1px 1px 0 var(--ink)":"4px 4px 0 var(--ink)",
                    transform:stage==="loading"?"translate(3px,3px)":"none",
                    cursor:stage==="loading"?"not-allowed":"pointer",transition:"all 0.12s ease",
                  }}>
                    {stage==="loading"?"CREATING ACCOUNT...":stage==="success"?"✓ WELCOME ABOARD":"LAUNCH PLATFORM →"}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <div style={{ textAlign:"center",marginTop:20 }}>
            <a href="/login" style={{ fontFamily:"var(--font-mono)",fontSize:"0.62rem",
              color:"#aaa",textDecoration:"none",letterSpacing:"0.08em" }}>
              ALREADY REGISTERED? → LOGIN
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
