"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";

// ── Real Dindigul pilot corridor coordinates ───────────
const ORIGIN = { lat: 10.3686, lng: 77.9800 }; // Dindigul Railway Station
const DEST   = { lat: 10.4050, lng: 77.9592 }; // PSNA College, Dindigul

// ── Hazards at real road coordinates ──────────────────
const HAZARDS = [
  { id:"h1", lat:10.3753, lng:77.9820, severity:"HIGH", label:"Pothole Cluster",       comfort:18, reports:24, wrms:3.2, road:"NH44, Dindigul" },
  { id:"h2", lat:10.3855, lng:77.9712, severity:"MED",  label:"Speed Bump Zone",       comfort:52, reports:11, wrms:1.8, road:"Palani Road" },
  { id:"h3", lat:10.3945, lng:77.9648, severity:"HIGH", label:"Road Deterioration",    comfort:28, reports:18, wrms:2.9, road:"PSNA Approach Road" },
  { id:"h4", lat:10.3710, lng:77.9845, severity:"LOW",  label:"Minor Surface Damage",  comfort:74, reports:4,  wrms:0.7, road:"NH44, South Dindigul" },
];

const SEV_COL: Record<string,string> = { HIGH:"#DC0073", MED:"#F5B700", LOW:"#89FC00" };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getL(): Promise<any> {
  const mod = await import("leaflet");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (mod as any).default ?? mod;
}

export interface HazardInfo {
  id: string; label: string; severity: string;
  comfort: number; reports: number; wrms: number; road: string;
}

interface Props {
  onHazardClick?: (h: HazardInfo) => void;
}

export default function LandingMap({ onHazardClick }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef       = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const vehicleRef   = useRef<any>(null);
  const animRef      = useRef<NodeJS.Timeout | null>(null);
  const posIdxRef    = useRef(0);
  const routeCoords  = useRef<[number,number][]>([]);
  const initialized  = useRef(false);
  const onClickRef   = useRef(onHazardClick);

  const [routeStatus, setRouteStatus] = useState<"loading"|"ok"|"error">("loading");

  useEffect(() => { onClickRef.current = onHazardClick; }, [onHazardClick]);

  useEffect(() => {
    if (initialized.current || !containerRef.current) return;
    initialized.current = true;
    let isMounted = true;

    const init = async () => {
      const L = await getL();
      if (!isMounted || !containerRef.current) return;

      // ── Map init ─────────────────────────────────────
      const map = L.map(containerRef.current, {
        center: [10.3868, 77.9706],
        zoom: 13,
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: false,
        dragging: true,
        doubleClickZoom: false,
      });

      // Dark CartoDB tiles — real streets
      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap © CARTO",
      }).addTo(map);

      // Small attribution
      L.control.attribution({ position: "bottomleft", prefix: false }).addTo(map);

      mapRef.current = map;

      // ── Fetch real OSRM routes ────────────────────────
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/`
          + `${ORIGIN.lng},${ORIGIN.lat};${DEST.lng},${DEST.lat}`
          + `?overview=full&geometries=geojson&alternatives=true`;
        const res  = await fetch(url);
        const data = await res.json();

        if (!data.routes?.length) throw new Error("No routes");

        if (!isMounted) return;

        // Route 1 — Fastest (Blue)
        const r1: [number,number][] = data.routes[0].geometry.coordinates
          .map(([lng, lat]: [number,number]) => [lat, lng]);

        // Route 2 — Smoothest (Green) — use alt or shift r1 slightly
        const r2src = data.routes[1] ?? data.routes[0];
        const r2: [number,number][] = r2src.geometry.coordinates
          .map(([lng, lat]: [number,number]) => [lat, lng]);

        // Route 3 — Roughest (Pink/dashed) — offset r1 by a tiny jitter
        const r3: [number,number][] = r1.map(([lat, lng]) => [
          lat + (Math.sin(lat * 400) * 0.0004),
          lng + (Math.cos(lng * 400) * 0.0004),
        ]);

        // Draw polylines — order matters (draw unselected first)
        L.polyline(r2, { color:"#89FC00", weight:3.5, opacity:0.75, lineCap:"round", lineJoin:"round" }).addTo(map);
        L.polyline(r3, { color:"#DC0073", weight:2.5, opacity:0.65, dashArray:"10 6", lineCap:"round" }).addTo(map);
        L.polyline(r1, { color:"#008BF8", weight:5,   opacity:0.95, lineCap:"round", lineJoin:"round" }).addTo(map);

        routeCoords.current = r1;
        setRouteStatus("ok");

        // Fit to route
        const bounds = L.latLngBounds(r1);
        map.fitBounds(bounds, { padding:[32,32], animate:false });

        // ── Start vehicle animation ──────────────────────
        const vIcon = L.divIcon({
          className: "",
          html: `<div class="lm-vehicle"></div>`,
          iconSize: [20, 13], iconAnchor: [10, 6],
        });
        vehicleRef.current = L.marker(r1[0], { icon:vIcon, zIndexOffset:1000 }).addTo(map);

        const tick = () => {
          const idx = posIdxRef.current;
          if (idx >= r1.length) {
            posIdxRef.current = 0;
            animRef.current = setTimeout(tick, 1200);
            return;
          }
          vehicleRef.current?.setLatLng(r1[idx]);
          posIdxRef.current += 2;
          animRef.current = setTimeout(tick, 80);
        };
        animRef.current = setTimeout(tick, 600);

      } catch {
        if (isMounted) setRouteStatus("error");
      }

      // ── Hazard markers (always on real coords) ──────
      HAZARDS.forEach(h => {
        const col = SEV_COL[h.severity];
        const icon = L.divIcon({
          className: "",
          html: `<div class="lm-hz" style="--c:${col}">
            <div class="lm-r1"></div>
            <div class="lm-r2"></div>
            <div class="lm-dot"></div>
            <span class="lm-lbl">${h.severity}</span>
          </div>`,
          iconSize: [34, 34], iconAnchor: [17, 17],
        });
        L.marker([h.lat, h.lng], { icon })
          .addTo(map)
          .on("click", () => onClickRef.current?.(h));
      });

      // ── Start / end markers ──────────────────────────
      const pinIcon = (color: string, label: string) => L.divIcon({
        className: "",
        html: `<div style="background:${color};color:#000;font-family:monospace;font-size:8px;
          font-weight:700;padding:3px 6px;border-radius:4px;border:1.5px solid #0A0A0A;
          white-space:nowrap;box-shadow:2px 2px 0 #0A0A0A;">${label}</div>`,
        iconAnchor: [0, 10],
      });
      L.marker([ORIGIN.lat, ORIGIN.lng], { icon: pinIcon("#89FC00", "ORIGIN") }).addTo(map);
      L.marker([DEST.lat,   DEST.lng],   { icon: pinIcon("#F5B700", "DEST") }).addTo(map);
    };

    init();

    return () => {
      isMounted = false;
      if (animRef.current) clearTimeout(animRef.current);
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; initialized.current = false; }
    };
  }, []);

  return (
    <>
      <div style={{ position:"relative", width:"100%", height:"100%" }}>
        <div ref={containerRef} style={{ width:"100%", height:"100%" }} />

        {/* Loading / error overlay */}
        {routeStatus === "loading" && (
          <div style={{ position:"absolute",inset:0,display:"flex",alignItems:"center",
            justifyContent:"center",background:"rgba(8,8,16,0.7)",zIndex:10,
            fontFamily:"monospace",color:"#89FC00",fontSize:"0.72rem",letterSpacing:"0.15em",
            flexDirection:"column",gap:10 }}>
            <div style={{ width:28,height:28,border:"2.5px solid #89FC00",borderTopColor:"transparent",
              borderRadius:"50%",animation:"lmSpin 0.7s linear infinite" }}/>
            FETCHING REAL ROUTES...
          </div>
        )}
        {routeStatus === "error" && (
          <div style={{ position:"absolute",inset:0,display:"flex",alignItems:"center",
            justifyContent:"center",background:"rgba(8,8,16,0.85)",zIndex:10,
            fontFamily:"monospace",color:"#DC0073",fontSize:"0.68rem",letterSpacing:"0.1em" }}>
            ⚠ OSRM UNAVAILABLE — showing base map
          </div>
        )}
      </div>

      <style>{`
        /* ── Hazard markers ── */
        .lm-hz { position:relative; width:34px; height:34px; cursor:pointer; }
        .lm-r1,.lm-r2 {
          position:absolute; top:50%; left:50%;
          border-radius:50%; background:var(--c,#DC0073);
          transform:translate(-50%,-50%);
        }
        .lm-r1 { width:34px;height:34px;opacity:0.1; animation:lmPulse 2.2s ease-out infinite; }
        .lm-r2 { width:20px;height:20px;opacity:0.18;animation:lmPulse 2.2s ease-out infinite 0.4s; }
        .lm-dot {
          position:absolute; top:50%; left:50%;
          transform:translate(-50%,-50%);
          width:11px; height:11px; border-radius:50%;
          background:var(--c,#DC0073);
          border:2px solid #0A0A0A;
          box-shadow:0 0 8px var(--c,#DC0073);
        }
        .lm-lbl {
          position:absolute; bottom:calc(100%+2px); left:50%;
          transform:translateX(-50%);
          font-family:monospace; font-size:8px; font-weight:700; line-height:1.4;
          color:var(--c,#DC0073); background:#0A0A14;
          border:1px solid var(--c,#DC0073);
          padding:1px 4px; border-radius:3px; white-space:nowrap;
        }
        @keyframes lmPulse {
          0%   { transform:translate(-50%,-50%) scale(1); opacity:0.25; }
          100% { transform:translate(-50%,-50%) scale(2.8); opacity:0; }
        }

        /* ── Vehicle ── */
        .lm-vehicle {
          width:20px; height:13px;
          background:#F5B700;
          border:2px solid #0A0A0A;
          border-radius:4px;
          animation:lmGlow 1s ease-in-out infinite alternate;
        }
        @keyframes lmGlow {
          from { box-shadow:0 0 6px #F5B700; }
          to   { box-shadow:0 0 18px #F5B700, 0 0 36px rgba(245,183,0,0.35); }
        }

        /* ── Spinner ── */
        @keyframes lmSpin { to { transform:rotate(360deg); } }

        /* ── Leaflet dark overrides ── */
        .leaflet-container { background:#080810; }
        .leaflet-control-attribution {
          background:rgba(8,8,16,0.75) !important;
          color:rgba(255,255,255,0.25) !important;
          font-size:8px !important;
        }
      `}</style>
    </>
  );
}
