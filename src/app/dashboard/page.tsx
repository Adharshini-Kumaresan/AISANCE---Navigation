"use client";
import dynamic from "next/dynamic";
import AuthGuard from "@/components/AuthGuard";
import { useAuth } from "@/lib/auth-context";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ── Types ──────────────────────────────────────────────
interface LatLng { lat: number; lng: number }
interface Route {
  id: string; label: string; color: string; colorName: string;
  coords: LatLng[]; distance: string; duration: string; comfort: string;
}
interface Hazard {
  id: string; lat: number; lng: number;
  severity: "HIGH"|"MED"|"LOW"; comfortScore: number;
  reports: number; wrmsIndex: number; roadName: string;
  lastDetected: string; passengerImpact: string;
}
interface FeedEntry { id: number; msg: string; col: string; time: string }

// ── Dynamic Leaflet Map ────────────────────────────────
const NavMap = dynamic(() => import("@/components/dashboard/NavMap"), {
  ssr: false,
  loading: () => (
    <div style={{ width:"100%",height:"100%",background:"#080810",display:"flex",
      alignItems:"center",justifyContent:"center" }}>
      <div style={{ fontFamily:"var(--font-mono)",color:"#89FC00",fontSize:"0.8rem",
        letterSpacing:"0.15em" }}>LOADING MAP...</div>
    </div>
  ),
});

// ── Haversine distance (meters) ────────────────────────
function haversine(a: LatLng, b: LatLng) {
  const R=6371000, dLat=(b.lat-a.lat)*Math.PI/180, dLng=(b.lng-a.lng)*Math.PI/180;
  const x=Math.sin(dLat/2)**2+Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLng/2)**2;
  return R*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));
}

// ── Generate hazards along route ───────────────────────
function generateHazards(coords: LatLng[], count=18): Hazard[] {
  const sevs: ("HIGH"|"MED"|"LOW")[] = ["HIGH","MED","LOW"];
  return Array.from({length:count},(_,i)=>{
    const base=coords[Math.floor(Math.random()*coords.length)];
    const sev=sevs[Math.floor(Math.random()*3)];
    const score=sev==="HIGH"?Math.floor(Math.random()*40):sev==="MED"?40+Math.floor(Math.random()*30):70+Math.floor(Math.random()*30);
    const wrms=sev==="HIGH"?2.5+Math.random()*1.5:sev==="MED"?1.2+Math.random()*1:0.3+Math.random()*0.8;
    return {
      id:`hz_${i}`,
      lat:base.lat+(Math.random()-0.5)*0.003,
      lng:base.lng+(Math.random()-0.5)*0.003,
      severity:sev,comfortScore:score,
      reports:sev==="HIGH"?12+Math.floor(Math.random()*20):sev==="MED"?5+Math.floor(Math.random()*10):1+Math.floor(Math.random()*5),
      wrmsIndex:parseFloat(wrms.toFixed(2)),
      roadName:`Segment ${Math.floor(i/3)+1}`,
      lastDetected:`${2+Math.floor(Math.random()*45)} min ago`,
      passengerImpact:sev==="HIGH"?"Severe":sev==="MED"?"Moderate":"Minor",
    };
  });
}

// ── Main Dashboard ─────────────────────────────────────
function Dashboard() {
  const { userProfile, logout, firestoreReady } = useAuth();
  const [origin, setOrigin] = useState("");
  const [dest, setDest]     = useState("");
  const [routes, setRoutes] = useState<Route[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<Route|null>(null);
  const [allHazards, setAllHazards]   = useState<Hazard[]>([]);
  const [visibleHazards, setVisibleHazards] = useState<Hazard[]>([]);
  const [activeHazard, setActiveHazard] = useState<Hazard|null>(null);
  const [vehiclePos, setVehiclePos]   = useState<LatLng|null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [routeLoading, setRouteLoading] = useState(false);
  const [feed, setFeed]   = useState<FeedEntry[]>([
    { id:1, msg:"AISANCE system online", col:"#89FC00", time:"now" },
    { id:2, msg:"Waiting for route input...", col:"rgba(255,255,255,0.5)", time:"now" },
  ]);
  const [routeError, setRouteError] = useState("");
  const animRef = useRef<NodeJS.Timeout|null>(null);
  const posIdxRef = useRef(0);
  const feedIdRef = useRef(100);

  const addFeed = useCallback((msg: string, col="rgba(255,255,255,0.7)") => {
    const now=new Date().toTimeString().slice(0,5);
    setFeed(f=>[{ id:feedIdRef.current++, msg, col, time:now }, ...f.slice(0,18)]);
  }, []);

  // Smart hazard filter — only show HIGH/MED within 800m of vehicle
  useEffect(() => {
    if (!vehiclePos || !allHazards.length) { setVisibleHazards(allHazards.filter(h=>h.severity==="HIGH"||h.severity==="MED").slice(0,8)); return; }
    const nearby = allHazards
      .filter(h=>(h.severity==="HIGH"||h.severity==="MED") && haversine(vehiclePos,h)<800)
      .sort((a,b)=>(a.severity==="HIGH"?0:1)-(b.severity==="HIGH"?0:1))
      .slice(0,8);
    setVisibleHazards(nearby);
    nearby.forEach(h=>{
      const d=haversine(vehiclePos,h);
      if(d<200) addFeed(`⚠ ${h.severity} hazard in ${Math.round(d)}m — Comfort: ${h.comfortScore}/100`, "#DC0073");
    });
  }, [vehiclePos, allHazards, addFeed]);

  // Geocode via Nominatim
  const geocode = async (q: string): Promise<LatLng|null> => {
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1`,
        { headers:{"User-Agent":"AISANCE-Nav/1.0"} });
      const d = await r.json();
      if (!d.length) return null;
      return { lat:parseFloat(d[0].lat), lng:parseFloat(d[0].lon) };
    } catch { return null; }
  };

  // Find routes via OSRM
  const findRoutes = async () => {
    if (!origin||!dest) return;
    setRouteLoading(true); setRouteError(""); setRoutes([]); setSelectedRoute(null);
    addFeed("Geocoding locations...", "#F5B700");
    const [oLL, dLL] = await Promise.all([geocode(origin), geocode(dest)]);
    if (!oLL||!dLL) { setRouteError("Could not geocode one or both locations. Try a more specific address."); setRouteLoading(false); return; }
    try {
      addFeed("Querying OSRM routing engine...", "#008BF8");
      const url=`https://router.project-osrm.org/route/v1/driving/${oLL.lng},${oLL.lat};${dLL.lng},${dLL.lat}?overview=full&geometries=geojson&alternatives=true`;
      const res = await fetch(url);
      const data = await res.json();
      if (!data.routes?.length) { setRouteError("No routes found between these locations."); setRouteLoading(false); return; }
      const configs=[
        { id:"blue",  label:"FASTEST",   color:"#008BF8", colorName:"blue",   comfort:"67/100" },
        { id:"green", label:"SMOOTHEST", color:"#89FC00", colorName:"green",  comfort:"89/100" },
        { id:"red",   label:"ALTERNATE", color:"#DC0073", colorName:"red",    comfort:"41/100" },
      ];
      const built: Route[] = data.routes.slice(0,3).map((r:{ geometry:{coordinates:[number,number][]}, distance:number, duration:number },i:number)=>{
        const coords=r.geometry.coordinates.map(([lng,lat]:[number,number])=>({lat,lng}));
        const cfg=configs[i]||configs[0];
        return { ...cfg, coords, distance:`${(r.distance/1000).toFixed(1)} km`, duration:`${Math.round(r.duration/60)} min` };
      });
      // Fill up to 3 routes by slightly offsetting if OSRM gave fewer
      while (built.length < 3) {
        const src=built[0];
        const cfg=configs[built.length];
        built.push({ ...cfg, coords:src.coords.map(c=>({lat:c.lat+(Math.random()-0.5)*0.001,lng:c.lng+(Math.random()-0.5)*0.001})),
          distance:src.distance, duration:src.duration });
      }
      setRoutes(built);
      // Generate hazards along the combined route
      const combined=[...built[0].coords,...built[1].coords.slice(0,built[1].coords.length/2|0)];
      setAllHazards(generateHazards(combined, 22));
      addFeed(`✓ ${built.length} routes found — Select one to begin`, "#89FC00");
    } catch {
      setRouteError("OSRM routing failed. Check your connection.");
    }
    setRouteLoading(false);
  };

  // Start ride — animate vehicle
  const startRide = () => {
    if (!selectedRoute) return;
    setIsNavigating(true);
    posIdxRef.current = 0;
    addFeed("▶ Navigation started", "#89FC00");
    addFeed("Smart hazard filtering active", "#008BF8");
    const coords = selectedRoute.coords;
    const STEP_MS = 120;
    const tick = () => {
      const idx = posIdxRef.current;
      if (idx >= coords.length) { stopRide(); return; }
      setVehiclePos(coords[idx]);
      posIdxRef.current += 3;
      animRef.current = setTimeout(tick, STEP_MS);
    };
    animRef.current = setTimeout(tick, STEP_MS);
  };

  const stopRide = () => {
    if (animRef.current) clearTimeout(animRef.current);
    setIsNavigating(false);
    setVehiclePos(null);
    addFeed("■ Navigation stopped", "#F5B700");
  };

  const SEV_COL: Record<string,string> = { HIGH:"#DC0073", MED:"#F5B700", LOW:"#89FC00" };

  return (
    <div style={{ width:"100vw",height:"100vh",background:"#080810",overflow:"hidden",
      display:"flex",flexDirection:"column",fontFamily:"var(--font-sans)",position:"relative" }}>

      {/* ── Top bar ─────────────────────────────── */}
      <div style={{ height:52,background:"#0A0A14",borderBottom:"2.5px solid rgba(137,252,0,0.2)",
        display:"flex",alignItems:"center",padding:"0 20px",gap:16,zIndex:50,flexShrink:0 }}>
        <a href="/" style={{ display:"flex",alignItems:"center",gap:8,textDecoration:"none" }}>
          <div style={{ padding:"4px 12px",border:"2px solid var(--lime)",borderRadius:8,background:"#0A0A14",boxShadow:"2px 2px 0 var(--lime)" }}>
            <span style={{ fontFamily:"var(--font-mono)",fontWeight:700,fontSize:"0.75rem",color:"var(--lime)",letterSpacing:"0.1em" }}>
              AISANCE<span style={{ color:"var(--yellow)" }}>NAV</span>
            </span>
          </div>
        </a>
        <div style={{ flex:1 }}/>
        <div style={{ fontFamily:"var(--font-mono)",fontSize:"0.62rem",color:"rgba(137,252,0,0.6)",letterSpacing:"0.1em" }}>
          {userProfile?.vehicle?.brand} {userProfile?.vehicle?.model} · {userProfile?.vehicle?.type}
        </div>
        <div style={{ padding:"4px 12px",border:"1px solid rgba(137,252,0,0.3)",borderRadius:6,
          fontFamily:"var(--font-mono)",fontSize:"0.62rem",color:"rgba(255,255,255,0.6)" }}>
          {userProfile?.fullName || userProfile?.email}
        </div>
        <button onClick={logout} style={{ padding:"5px 12px",border:"1.5px solid rgba(220,0,115,0.4)",
          borderRadius:6,background:"transparent",color:"rgba(220,0,115,0.7)",cursor:"pointer",
          fontFamily:"var(--font-mono)",fontSize:"0.6rem",letterSpacing:"0.1em" }}>
          LOGOUT
        </button>
      </div>

      {/* ── Firestore Rules Warning Banner ──────── */}
      {!firestoreReady && (
        <div style={{ background:"rgba(245,183,0,0.12)",borderBottom:"1.5px solid rgba(245,183,0,0.4)",
          padding:"8px 20px",display:"flex",alignItems:"center",gap:10,flexShrink:0,zIndex:40 }}>
          <span style={{ fontSize:"0.75rem" }}>⚠️</span>
          <span style={{ fontFamily:"var(--font-mono)",fontSize:"0.62rem",color:"#F5B700",flex:1 }}>
            FIRESTORE RULES NOT UPDATED — Profile data won&apos;t persist. Update your Firestore rules in Firebase Console to enable full features.
          </span>
          <a href="https://console.firebase.google.com" target="_blank" rel="noreferrer"
            style={{ fontFamily:"var(--font-mono)",fontSize:"0.6rem",color:"#F5B700",
              border:"1px solid rgba(245,183,0,0.5)",borderRadius:4,padding:"3px 8px",textDecoration:"none" }}>
            OPEN CONSOLE →
          </a>
        </div>
      )}

      {/* ── Main area ───────────────────────────── */}
      <div style={{ flex:1,display:"flex",overflow:"hidden",position:"relative" }}>

        {/* ── Map ─────────────────────────────── */}
        <div style={{ flex:1,position:"relative" }}>
          <NavMap
            routes={routes} selectedRoute={selectedRoute}
            visibleHazards={visibleHazards} vehiclePos={vehiclePos}
            onHazardClick={setActiveHazard}
          />
        </div>

        {/* ── Left Panel ──────────────────────── */}
        <motion.div
          initial={{ x:-340 }} animate={{ x:0 }}
          transition={{ type:"spring",stiffness:100,damping:18 }}
          style={{ width:340,background:"#0A0A14",borderLeft:"2.5px solid rgba(137,252,0,0.15)",
            display:"flex",flexDirection:"column",zIndex:10,flexShrink:0,overflow:"hidden" }}
        >
          {/* Route search */}
          <div style={{ padding:18,borderBottom:"1.5px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontFamily:"var(--font-mono)",fontSize:"0.6rem",fontWeight:700,
              color:"rgba(137,252,0,0.7)",letterSpacing:"0.15em",marginBottom:14 }}>
              ◈ ROUTE_PLANNER.nav
            </div>

            <div style={{ display:"flex",flexDirection:"column",gap:10,marginBottom:14 }}>
              {[
                { label:"ORIGIN", val:origin, set:setOrigin, ph:"Start location or 'My Location'" },
                { label:"DESTINATION", val:dest, set:setDest, ph:"Where are you going?" },
              ].map(f=>(
                <div key={f.label}>
                  <label htmlFor={`route-${f.label.toLowerCase()}`} style={{ display:"block",fontFamily:"var(--font-mono)",fontSize:"0.55rem",color:"rgba(255,255,255,0.35)",
                    marginBottom:5,letterSpacing:"0.12em" }}>{f.label}</label>
                  <input id={`route-${f.label.toLowerCase()}`} value={f.val} onChange={e=>f.set(e.target.value)}
                    placeholder={f.ph}
                    style={{ width:"100%",padding:"9px 12px",fontFamily:"var(--font-mono)",
                      fontSize:"0.72rem",background:"rgba(255,255,255,0.05)",
                      border:"1.5px solid rgba(137,252,0,0.25)",borderRadius:8,
                      outline:"none",color:"#fff",letterSpacing:"0.04em" }} />
                </div>
              ))}
            </div>

            {routeError && (
              <div role="alert" style={{ fontFamily:"var(--font-mono)",fontSize:"0.62rem",color:"#DC0073",
                background:"rgba(220,0,115,0.08)",border:"1px solid rgba(220,0,115,0.3)",
                borderRadius:6,padding:"8px 10px",marginBottom:10 }}>
                ⚠ {routeError}
              </div>
            )}

            <div style={{ display:"flex",gap:8 }}>
              <button onClick={findRoutes} disabled={routeLoading||!origin||!dest}
                style={{ flex:1,padding:"10px",fontFamily:"var(--font-mono)",fontWeight:700,
                  fontSize:"0.72rem",letterSpacing:"0.08em",
                  background:routeLoading?"rgba(0,139,248,0.3)":"var(--blue)",
                  color:"#fff",border:"2px solid rgba(0,139,248,0.6)",borderRadius:8,cursor:"pointer",
                  opacity:(!origin||!dest)?0.5:1 }}>
                {routeLoading?"ROUTING...":"FIND ROUTES →"}
              </button>
              {selectedRoute && !isNavigating && (
                <button onClick={startRide}
                  style={{ flex:1,padding:"10px",fontFamily:"var(--font-mono)",fontWeight:700,
                    fontSize:"0.72rem",letterSpacing:"0.08em",
                    background:"var(--lime)",color:"var(--ink)",
                    border:"2px solid rgba(137,252,0,0.8)",borderRadius:8,cursor:"pointer" }}>
                  START RIDE ▶
                </button>
              )}
              {isNavigating && (
                <button onClick={stopRide}
                  style={{ flex:1,padding:"10px",fontFamily:"var(--font-mono)",fontWeight:700,
                    fontSize:"0.72rem",letterSpacing:"0.08em",
                    background:"var(--pink)",color:"#fff",
                    border:"2px solid rgba(220,0,115,0.8)",borderRadius:8,cursor:"pointer" }}>
                  STOP ■
                </button>
              )}
            </div>
          </div>

          {/* Route cards */}
          {routes.length>0 && (
            <div style={{ padding:"14px 18px",borderBottom:"1.5px solid rgba(255,255,255,0.06)" }}>
              <div style={{ fontFamily:"var(--font-mono)",fontSize:"0.58rem",color:"rgba(255,255,255,0.35)",
                letterSpacing:"0.15em",marginBottom:10 }}>SELECT_ROUTE</div>
              <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
                {routes.map(r=>(
                  <motion.button key={r.id} aria-pressed={selectedRoute?.id===r.id} onClick={()=>{ setSelectedRoute(r); addFeed(`Route selected: ${r.label}`,r.color); }}
                    whileHover={{ scale:1.02 }} whileTap={{ scale:0.98 }}
                    style={{ padding:"10px 14px",border:`2px solid ${r.color}`,borderRadius:10,
                      background:selectedRoute?.id===r.id?`${r.color}22`:"rgba(255,255,255,0.03)",
                      cursor:"pointer",display:"flex",alignItems:"center",gap:10,
                      boxShadow:selectedRoute?.id===r.id?`0 0 14px ${r.color}40`:"none",
                      transition:"all 0.15s ease" }}>
                    <div style={{ width:10,height:10,borderRadius:"50%",background:r.color,flexShrink:0,
                      boxShadow:`0 0 8px ${r.color}` }}/>
                    <div style={{ flex:1,textAlign:"left" }}>
                      <div style={{ fontFamily:"var(--font-mono)",fontWeight:700,fontSize:"0.7rem",color:r.color,letterSpacing:"0.08em" }}>
                        {r.label}
                      </div>
                      <div style={{ fontFamily:"var(--font-mono)",fontSize:"0.58rem",color:"rgba(255,255,255,0.4)",marginTop:2 }}>
                        {r.distance} · {r.duration} · Comfort {r.comfort}
                      </div>
                    </div>
                    {selectedRoute?.id===r.id && <span style={{ color:r.color,fontSize:"0.8rem" }}>✓</span>}
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          {/* Live feed */}
          <div style={{ flex:1,padding:"14px 18px",overflow:"hidden",display:"flex",flexDirection:"column" }}>
            <div style={{ fontFamily:"var(--font-mono)",fontSize:"0.58rem",color:"rgba(137,252,0,0.6)",
              letterSpacing:"0.15em",marginBottom:10,display:"flex",alignItems:"center",gap:6 }}>
              <span style={{ width:6,height:6,borderRadius:"50%",background:"#89FC00",display:"inline-block",
                animation:"blink 1.2s step-end infinite" }}/>
              LIVE_FEED.stream
            </div>
            <div style={{ flex:1,overflow:"hidden",display:"flex",flexDirection:"column",gap:6 }}>
              <AnimatePresence initial={false}>
                {feed.slice(0,14).map(e=>(
                  <motion.div key={e.id} initial={{ opacity:0,y:-8 }} animate={{ opacity:1,y:0 }}
                    exit={{ opacity:0 }} transition={{ duration:0.25 }}
                    style={{ borderLeft:`2px solid ${e.col}`,paddingLeft:8 }}>
                    <div style={{ fontFamily:"var(--font-mono)",fontSize:"0.6rem",color:"rgba(255,255,255,0.3)",marginBottom:1 }}>
                      {e.time}
                    </div>
                    <div style={{ fontFamily:"var(--font-mono)",fontSize:"0.65rem",color:"rgba(255,255,255,0.75)",lineHeight:1.4 }}>
                      {e.msg}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── Hazard Popup ─────────────────────────── */}
      <AnimatePresence>
        {activeHazard && (
          <motion.div
            initial={{ opacity:0,scale:0.88,y:20 }}
            animate={{ opacity:1,scale:1,y:0 }}
            exit={{ opacity:0,scale:0.88,y:20 }}
            transition={{ type:"spring",stiffness:200,damping:20 }}
            style={{ position:"fixed",bottom:24,left:"50%",transform:"translateX(-50%)",
              zIndex:200,width:360,
              border:`3px solid ${SEV_COL[activeHazard.severity]}`,
              borderRadius:16,overflow:"hidden",
              boxShadow:`6px 6px 0 var(--ink), 0 0 30px ${SEV_COL[activeHazard.severity]}40` }}
          >
            <div style={{ background:"var(--ink)",padding:"8px 14px",
              display:"flex",alignItems:"center",gap:8 }}>
              <div style={{ width:10,height:10,borderRadius:"50%",background:"#FF5F57" }}/>
              <div style={{ width:10,height:10,borderRadius:"50%",background:"#FEBC2E" }}/>
              <div style={{ width:10,height:10,borderRadius:"50%",background:"#28C840" }}/>
              <span style={{ fontFamily:"var(--font-mono)",fontSize:"0.6rem",fontWeight:700,
                color:SEV_COL[activeHazard.severity],letterSpacing:"0.12em",flex:1,textAlign:"center" }}>
                HAZARD_DETAIL // {activeHazard.severity}
              </span>
              <button aria-label="Close hazard details" onClick={()=>setActiveHazard(null)}
                style={{ background:"none",border:"none",color:"rgba(255,255,255,0.5)",cursor:"pointer",fontSize:"1rem" }}>×</button>
            </div>
            <div style={{ background:"var(--bg)",padding:"20px" }}>
              {/* Comfort bar */}
              <div style={{ marginBottom:16 }}>
                <div style={{ display:"flex",justifyContent:"space-between",
                  fontFamily:"var(--font-mono)",fontSize:"0.6rem",marginBottom:6 }}>
                  <span>COMFORT SCORE</span>
                  <span style={{ color:SEV_COL[activeHazard.severity],fontWeight:700 }}>
                    {activeHazard.comfortScore}/100 — {activeHazard.comfortScore<=40?"SEVERE":activeHazard.comfortScore<=70?"MODERATE":"COMFORTABLE"}
                  </span>
                </div>
                <div style={{ height:10,border:"2px solid var(--ink)",borderRadius:4,background:"rgba(255,255,255,0.3)",overflow:"hidden" }}>
                  <motion.div initial={{ width:0 }} animate={{ width:`${activeHazard.comfortScore}%` }}
                    transition={{ duration:0.8 }}
                    style={{ height:"100%",background:SEV_COL[activeHazard.severity],borderRadius:2 }}/>
                </div>
              </div>
              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10 }}>
                {[
                  { l:"SEVERITY",  v:activeHazard.severity,      col:SEV_COL[activeHazard.severity] },
                  { l:"REPORTS",   v:`${activeHazard.reports} vehicles`, col:"#fff" },
                  { l:"WRMS INDEX",v:activeHazard.wrmsIndex,     col:"#F5B700" },
                  { l:"LAST SEEN", v:activeHazard.lastDetected,  col:"rgba(255,255,255,0.6)" },
                  { l:"ROAD",      v:activeHazard.roadName,      col:"#fff" },
                  { l:"IMPACT",    v:activeHazard.passengerImpact,col:SEV_COL[activeHazard.severity] },
                ].map(item=>(
                  <div key={item.l} style={{ background:"rgba(0,0,0,0.06)",borderRadius:8,padding:"8px 10px",
                    border:"1px solid rgba(0,0,0,0.08)" }}>
                    <div style={{ fontFamily:"var(--font-mono)",fontSize:"0.52rem",color:"#999",letterSpacing:"0.1em",marginBottom:3 }}>
                      {item.l}
                    </div>
                    <div style={{ fontFamily:"var(--font-mono)",fontWeight:700,fontSize:"0.72rem",color:item.col }}>
                      {String(item.v)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}`}</style>
    </div>
  );
}

export default function DashboardPage() {
  return <AuthGuard><Dashboard/></AuthGuard>;
}
