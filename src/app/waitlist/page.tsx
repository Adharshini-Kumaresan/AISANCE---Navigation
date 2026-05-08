"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/auth-context";

// Animated ticker items
const TICKER_ITEMS = [
  "WAITLIST ACTIVE",
  "COMFORT INTELLIGENCE PLATFORM",
  "EARLY ACCESS PROGRAM",
  "AISANCE_NAVIGATION_v1.0",
  "STATUS: PENDING_REVIEW",
  "VEHICLE DATA LOGGED",
];

function TickerLine({ reverse = false }: { reverse?: boolean }) {
  const items = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div style={{ overflow: "hidden", whiteSpace: "nowrap", borderTop: "1.5px solid rgba(0,0,0,0.08)", padding: "10px 0" }}>
      <motion.div
        animate={{ x: reverse ? ["0%", "50%"] : ["0%", "-50%"] }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        style={{ display: "inline-flex", gap: 40 }}
      >
        {items.map((item, i) => (
          <span key={i} style={{
            fontFamily: "var(--font-mono)", fontSize: "0.6rem", fontWeight: 700,
            letterSpacing: "0.18em", color: i % 3 === 0 ? "var(--lime)" : i % 3 === 1 ? "var(--pink)" : "#888",
          }}>
            ◆ {item}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export default function WaitlistPage() {
  const router = useRouter();
  const { userProfile, logout } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Animated particle canvas background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    type Particle = { x: number; y: number; vx: number; vy: number; r: number; alpha: number; col: string };
    const COLORS = ["#89FC00", "#DC0073", "#008BF8", "#F5B700"];
    const particles: Particle[] = Array.from({ length: 60 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 0.5,
      alpha: Math.random() * 0.4 + 0.1,
      col: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));

    let raf: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.col + Math.round(p.alpha * 255).toString(16).padStart(2, "0");
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  const vehicle = userProfile?.vehicle;
  const queueNumber = userProfile?.uid
    ? parseInt(userProfile.uid.slice(-4), 16) % 900 + 100
    : "—";

  return (
    <div style={{
      minHeight: "100vh", background: "var(--bg)",
      display: "flex", flexDirection: "column",
      fontFamily: "var(--font-sans)", position: "relative", overflow: "hidden",
    }}>
      {/* Particle canvas */}
      <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }} />

      {/* Grid overlay */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 1,
        backgroundImage: "linear-gradient(rgba(10,10,10,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(10,10,10,0.05) 1px,transparent 1px)",
        backgroundSize: "40px 40px",
      }} />

      {/* Decorative rotating rings */}
      <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        style={{ position: "fixed", top: "5%", right: "-8%", width: 340, height: 340,
          border: "2px solid rgba(137,252,0,0.15)", borderRadius: "50%", pointerEvents: "none", zIndex: 1 }} />
      <motion.div animate={{ rotate: [0, -360] }} transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
        style={{ position: "fixed", bottom: "5%", left: "-10%", width: 280, height: 280,
          border: "2px solid rgba(220,0,115,0.15)", borderRadius: "50%", pointerEvents: "none", zIndex: 1 }} />

      {/* Top bar */}
      <div style={{ height: 52, background: "var(--bg)", borderBottom: "2.5px solid var(--ink)",
        display: "flex", alignItems: "center", padding: "0 24px", gap: 12, zIndex: 50, flexShrink: 0 }}>
        <a href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
          <div style={{ padding: "4px 12px", border: "2.5px solid var(--ink)", borderRadius: 8,
            background: "var(--ink)", boxShadow: "2px 2px 0 var(--lime)" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: "0.75rem",
              color: "var(--lime)", letterSpacing: "0.1em" }}>
              AISANCE<span style={{ color: "var(--yellow)" }}>NAV</span>
            </span>
          </div>
        </a>
        <div style={{ flex: 1 }} />
        {userProfile && (
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.62rem",
            color: "#888", letterSpacing: "0.08em" }}>
            {userProfile.email}
          </div>
        )}
        <button onClick={async () => { await logout(); router.push("/"); }}
          style={{ padding: "5px 12px", border: "1.5px solid rgba(220,0,115,0.4)",
            borderRadius: 6, background: "transparent", color: "rgba(220,0,115,0.7)",
            cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: "0.6rem", letterSpacing: "0.1em" }}>
          LOGOUT
        </button>
      </div>

      {/* Ticker */}
      <div style={{ zIndex: 10, background: "rgba(255,255,255,0.6)", backdropFilter: "blur(4px)" }}>
        <TickerLine />
        <TickerLine reverse />
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
        padding: "40px 20px", zIndex: 10, position: "relative" }}>
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 90, damping: 16 }}
          style={{ width: "100%", maxWidth: 600 }}
        >
          {/* Main card */}
          <div style={{ border: "3px solid var(--ink)", borderRadius: 20,
            boxShadow: "10px 10px 0 var(--ink)", overflow: "hidden" }}>

            {/* Title bar */}
            <div style={{ background: "var(--ink)", padding: "12px 18px",
              display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#FF5F57" }} />
              <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#FEBC2E" }} />
              <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#28C840" }} />
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.68rem", fontWeight: 700,
                color: "var(--lime)", letterSpacing: "0.12em", flex: 1, textAlign: "center" }}>
                AISANCE_WAITLIST.exe // STATUS: PENDING_REVIEW
              </span>
            </div>

            <div style={{ background: "var(--bg)", padding: "36px 32px" }}>

              {/* Success badge */}
              <motion.div
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.2 }}
                style={{ textAlign: "center", marginBottom: 28 }}
              >
                <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                  {/* Animated check ring */}
                  <div style={{ position: "relative", width: 80, height: 80 }}>
                    <motion.div
                      animate={{ rotate: [0, 360] }}
                      transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                      style={{ position: "absolute", inset: 0, border: "3px dashed var(--lime)",
                        borderRadius: "50%", opacity: 0.5 }}
                    />
                    <div style={{ position: "absolute", inset: 6, border: "3px solid var(--ink)",
                      borderRadius: "50%", background: "var(--lime)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      boxShadow: "3px 3px 0 var(--ink)" }}>
                      <span style={{ fontSize: "2rem", lineHeight: 1 }}>✓</span>
                    </div>
                  </div>
                  <div>
                    <h1 style={{ fontFamily: "var(--font-sans)", fontWeight: 700, fontSize: "1.6rem",
                      letterSpacing: "-0.04em", color: "var(--ink)", marginBottom: 4 }}>
                      YOU&apos;RE ON THE LIST
                    </h1>
                    <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.65rem", color: "#888", letterSpacing: "0.1em" }}>
                      ACCOUNT CREATED · WAITLIST ENTRY LOGGED · REVIEW PENDING
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Queue number */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 }}
                style={{ background: "var(--ink)", border: "3px solid var(--ink)", borderRadius: 14,
                  padding: "16px 20px", marginBottom: 20,
                  boxShadow: "5px 5px 0 var(--lime)", display: "flex", alignItems: "center", gap: 16 }}
              >
                <div style={{ textAlign: "center", minWidth: 64 }}>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.52rem", fontWeight: 700,
                    letterSpacing: "0.15em", color: "rgba(255,255,255,0.4)", marginBottom: 4 }}>
                    QUEUE_NO
                  </div>
                  <div style={{ fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: "2rem",
                    color: "var(--lime)", lineHeight: 1, letterSpacing: "-0.02em" }}>
                    #{queueNumber}
                  </div>
                </div>
                <div style={{ width: 1, alignSelf: "stretch", background: "rgba(255,255,255,0.1)" }} />
                <div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.62rem", fontWeight: 700,
                    color: "var(--yellow)", letterSpacing: "0.08em", marginBottom: 4 }}>
                    EARLY_ACCESS_PROGRAM
                  </div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.58rem", color: "rgba(255,255,255,0.5)",
                    lineHeight: 1.6, letterSpacing: "0.04em" }}>
                    You&apos;ll be notified at<br />
                    <span style={{ color: "#fff", fontWeight: 700 }}>{userProfile?.email ?? "your email"}</span><br />
                    when access is approved.
                  </div>
                </div>
              </motion.div>

              {/* Profile & Vehicle Summary */}
              <AnimatePresence>
                {userProfile && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                    style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}
                  >
                    {/* Identity block */}
                    <div style={{ border: "2.5px solid var(--ink)", borderRadius: 12,
                      padding: "14px 16px", boxShadow: "3px 3px 0 var(--ink)", background: "rgba(255,255,255,0.7)" }}>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.52rem", fontWeight: 700,
                        letterSpacing: "0.15em", color: "#888", marginBottom: 10 }}>
                        ◈ PILOT_IDENTITY
                      </div>
                      {[
                        { label: "NAME", value: userProfile.fullName },
                        { label: "EMAIL", value: userProfile.email, mono: true },
                        { label: "STATUS", value: "PENDING REVIEW", col: "var(--pink)" },
                      ].map(item => (
                        <div key={item.label} style={{ marginBottom: 8 }}>
                          <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.5rem",
                            color: "#aaa", letterSpacing: "0.12em", marginBottom: 2 }}>
                            {item.label}
                          </div>
                          <div style={{ fontFamily: item.mono ? "var(--font-mono)" : "var(--font-sans)",
                            fontWeight: 700, fontSize: item.mono ? "0.6rem" : "0.78rem",
                            color: item.col ?? "var(--ink)", wordBreak: "break-all" }}>
                            {item.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Vehicle block */}
                    <div style={{ border: "2.5px solid var(--ink)", borderRadius: 12,
                      padding: "14px 16px", boxShadow: "3px 3px 0 var(--ink)", background: "rgba(255,255,255,0.7)" }}>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.52rem", fontWeight: 700,
                        letterSpacing: "0.15em", color: "#888", marginBottom: 10 }}>
                        ◈ VEHICLE_PROFILE
                      </div>
                      {vehicle ? [
                        { label: "BRAND", value: vehicle.brand },
                        { label: "MODEL", value: vehicle.model },
                        { label: "TYPE", value: vehicle.type, col: "var(--blue)" },
                      ].map(item => (
                        <div key={item.label} style={{ marginBottom: 8 }}>
                          <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.5rem",
                            color: "#aaa", letterSpacing: "0.12em", marginBottom: 2 }}>
                            {item.label}
                          </div>
                          <div style={{ fontFamily: "var(--font-sans)", fontWeight: 700, fontSize: "0.78rem",
                            color: item.col ?? "var(--ink)" }}>
                            {item.value}
                          </div>
                        </div>
                      )) : (
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.62rem",
                          color: "#aaa", letterSpacing: "0.06em", marginTop: 4 }}>
                          No vehicle data
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Info strip */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.55 }}
                style={{ background: "rgba(137,252,0,0.1)", border: "2px solid rgba(137,252,0,0.4)",
                  borderRadius: 10, padding: "12px 16px", marginBottom: 22 }}
              >
                <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.6rem", fontWeight: 700,
                  color: "#1a8a00", letterSpacing: "0.08em", marginBottom: 6 }}>
                  ✓ WHAT HAPPENS NEXT
                </div>
                {[
                  "Your profile & vehicle details have been saved to Firestore.",
                  "Our team will review your application within 2–5 business days.",
                  "You'll receive an email at the address above once access is granted.",
                  "Early access includes full route planning, hazard mapping & comfort scoring.",
                ].map((line, i) => (
                  <div key={i} style={{ fontFamily: "var(--font-mono)", fontSize: "0.58rem",
                    color: "#2a6a00", marginBottom: 4, display: "flex", gap: 8, alignItems: "flex-start" }}>
                    <span style={{ flexShrink: 0, marginTop: 1 }}>→</span>
                    <span>{line}</span>
                  </div>
                ))}
              </motion.div>

              {/* CTA */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.65 }}
                style={{ display: "flex", gap: 10 }}
              >
                <a href="/" style={{ flex: 1, padding: "12px", display: "block", textAlign: "center",
                  fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: "0.75rem",
                  letterSpacing: "0.1em", border: "2.5px solid var(--ink)", borderRadius: 10,
                  background: "transparent", color: "var(--ink)", textDecoration: "none",
                  boxShadow: "3px 3px 0 var(--ink)", transition: "all 0.12s ease" }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.background = "var(--ink)";
                    (e.currentTarget as HTMLElement).style.color = "#fff";
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.background = "transparent";
                    (e.currentTarget as HTMLElement).style.color = "var(--ink)";
                  }}
                >
                  ← BACK TO HOME
                </a>
                <button
                  onClick={async () => { await logout(); router.push("/login"); }}
                  style={{ flex: 1, padding: "12px",
                    fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: "0.75rem",
                    letterSpacing: "0.1em", border: "2.5px solid var(--pink)", borderRadius: 10,
                    background: "rgba(220,0,115,0.08)", color: "var(--pink)",
                    boxShadow: "3px 3px 0 var(--pink)", cursor: "pointer",
                    transition: "all 0.12s ease" }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.background = "var(--pink)";
                    (e.currentTarget as HTMLElement).style.color = "#fff";
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.background = "rgba(220,0,115,0.08)";
                    (e.currentTarget as HTMLElement).style.color = "var(--pink)";
                  }}
                >
                  SIGN OUT →
                </button>
              </motion.div>
            </div>
          </div>

          {/* Sub-note */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            style={{ textAlign: "center", marginTop: 20, fontFamily: "var(--font-mono)",
              fontSize: "0.58rem", color: "#aaa", letterSpacing: "0.08em" }}
          >
            AISANCE NAVIGATION — COGNITIVE COMFORT INTELLIGENCE · EARLY ACCESS BETA
          </motion.p>
        </motion.div>
      </div>

      {/* Bottom ticker */}
      <div style={{ zIndex: 10, background: "rgba(255,255,255,0.6)", backdropFilter: "blur(4px)" }}>
        <TickerLine reverse />
      </div>
    </div>
  );
}
