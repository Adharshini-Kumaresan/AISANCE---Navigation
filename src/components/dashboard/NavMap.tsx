"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

interface LatLng { lat: number; lng: number }
interface Route {
  id: string; label: string; color: string;
  coords: LatLng[]; distance: string; duration: string;
}
interface Hazard {
  id: string; lat: number; lng: number;
  severity: "HIGH"|"MED"|"LOW"; comfortScore: number;
  reports: number; wrmsIndex: number; roadName: string;
  lastDetected: string; passengerImpact: string;
}
interface Props {
  routes: Route[];
  selectedRoute: Route | null;
  visibleHazards: Hazard[];
  vehiclePos: LatLng | null;
  onHazardClick: (h: Hazard) => void;
}

// Use `any` for Leaflet instances — types imported only for shapes
/* eslint-disable @typescript-eslint/no-explicit-any */
const SEV_COL: Record<string,string> = { HIGH:"#DC0073", MED:"#F5B700", LOW:"#89FC00" };

async function getL(): Promise<any> {
  const mod = await import("leaflet");
  return (mod as any).default ?? mod;
}

export default function NavMap({ routes, selectedRoute, visibleHazards, vehiclePos, onHazardClick }: Props) {
  const containerRef    = useRef<HTMLDivElement>(null);
  const mapRef          = useRef<any>(null);
  const routeLayersRef  = useRef<any[]>([]);
  const hazardLayersRef = useRef<Map<string,any>>(new Map());
  const vehicleRef      = useRef<any>(null);
  const initialized     = useRef(false);
  const onClickRef      = useRef(onHazardClick);

  useEffect(() => { onClickRef.current = onHazardClick; }, [onHazardClick]);

  // ── Initialize map ──────────────────────────────────────
  useEffect(() => {
    if (initialized.current || !containerRef.current) return;
    initialized.current = true;

    getL().then((L) => {
      const map = L.map(containerRef.current!, {
        center: [10.3673, 77.9803],
        zoom: 13,
        zoomControl: false,
      });

      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        { attribution: "© OpenStreetMap © CARTO", maxZoom: 19 }
      ).addTo(map);

      L.control.zoom({ position: "topright" }).addTo(map);
      mapRef.current = map;

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (p) => map.setView([p.coords.latitude, p.coords.longitude], 14),
          () => {}
        );
      }
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        initialized.current = false;
      }
    };
  }, []);

  // ── Routes ──────────────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const timer = setTimeout(async () => {
      const L = await getL();
      routeLayersRef.current.forEach((l: any) => l.remove());
      routeLayersRef.current = [];

      routes.forEach(route => {
        const isSelected = selectedRoute?.id === route.id;
        const latlngs = route.coords.map(c => [c.lat, c.lng] as [number,number]);
        const poly = L.polyline(latlngs, {
          color: route.color,
          weight: isSelected ? 7 : 3,
          opacity: isSelected ? 1 : 0.35,
          dashArray: route.id === "red" ? "12 7" : undefined,
          lineCap: "round", lineJoin: "round",
        }).addTo(map);
        routeLayersRef.current.push(poly);
      });

      const target = selectedRoute ?? routes[0];
      if (target?.coords.length) {
        const bounds = L.latLngBounds(target.coords.map((c: LatLng) => [c.lat, c.lng] as [number,number]));
        map.fitBounds(bounds, { padding: [50, 50], animate: true });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [routes, selectedRoute]);

  // ── Hazard markers ──────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    getL().then((L) => {
      const activeIds = new Set(visibleHazards.map(h => h.id));
      hazardLayersRef.current.forEach((m: any, id: string) => {
        if (!activeIds.has(id)) { m.remove(); hazardLayersRef.current.delete(id); }
      });

      visibleHazards.forEach(h => {
        if (hazardLayersRef.current.has(h.id)) return;
        const col = SEV_COL[h.severity];
        const icon = L.divIcon({
          className: "",
          html: `<div class="hz-wrap" style="--c:${col}">
            <div class="hz-ring hz-r1"></div>
            <div class="hz-ring hz-r2"></div>
            <div class="hz-dot"></div>
            <div class="hz-label">${h.severity}</div>
          </div>`,
          iconSize: [36,36], iconAnchor: [18,18],
        });
        const marker = L.marker([h.lat, h.lng], { icon }).addTo(map);
        marker.on("click", () => onClickRef.current(h));
        hazardLayersRef.current.set(h.id, marker);
      });
    });
  }, [visibleHazards]);

  // ── Vehicle marker ──────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    getL().then((L) => {
      if (!vehiclePos) {
        vehicleRef.current?.remove();
        vehicleRef.current = null;
        return;
      }

      const icon = L.divIcon({
        className: "",
        html: `<div class="vehicle-marker"></div>`,
        iconSize: [22, 14], iconAnchor: [11, 7],
      });

      if (vehicleRef.current) {
        vehicleRef.current.setLatLng([vehiclePos.lat, vehiclePos.lng]);
      } else {
        vehicleRef.current = L.marker([vehiclePos.lat, vehiclePos.lng], { icon, zIndexOffset: 1000 }).addTo(map);
      }
      map.panTo([vehiclePos.lat, vehiclePos.lng], { animate: true, duration: 0.4, easeLinearity: 0.8 });
    });
  }, [vehiclePos]);

  return (
    <>
      <div ref={containerRef} style={{ width:"100%", height:"100%", position:"relative" }} />
      <style>{`
        .hz-wrap { position:relative; width:36px; height:36px; cursor:pointer; }
        .hz-ring {
          position:absolute; top:50%; left:50%;
          transform:translate(-50%,-50%);
          border-radius:50%;
          background:var(--c, #DC0073);
        }
        .hz-r1 { width:36px;height:36px;opacity:0.12;animation:hzPulse 2s ease-out infinite; }
        .hz-r2 { width:22px;height:22px;opacity:0.18;animation:hzPulse 2s ease-out infinite 0.35s; }
        .hz-dot {
          position:absolute; top:50%;left:50%;
          transform:translate(-50%,-50%);
          width:12px;height:12px;border-radius:50%;
          background:var(--c,#DC0073);
          border:2px solid #0A0A0A;
          box-shadow:0 0 10px var(--c,#DC0073);
        }
        .hz-label {
          position:absolute; bottom:calc(100% + 2px); left:50%;
          transform:translateX(-50%);
          font-family:monospace; font-size:8px; font-weight:700;
          color:var(--c,#DC0073); background:#0A0A14;
          border:1px solid var(--c,#DC0073);
          padding:1px 5px; border-radius:3px; white-space:nowrap;
          line-height:1.4;
        }
        @keyframes hzPulse {
          0%  { transform:translate(-50%,-50%) scale(1); opacity:0.3; }
          100%{ transform:translate(-50%,-50%) scale(2.8); opacity:0; }
        }
        .vehicle-marker {
          width:22px; height:14px;
          background:#F5B700;
          border:2.5px solid #0A0A0A;
          border-radius:4px;
          animation:vGlow 1s ease-in-out infinite alternate;
        }
        @keyframes vGlow {
          from { box-shadow:0 0 8px #F5B700; }
          to   { box-shadow:0 0 22px #F5B700, 0 0 44px rgba(245,183,0,0.35); }
        }
        .leaflet-container { background:#080810; }
        .leaflet-control-zoom a {
          background:#0A0A14 !important;
          border:1.5px solid rgba(137,252,0,0.3) !important;
          color:#89FC00 !important;
          font-family:monospace !important;
        }
        .leaflet-control-zoom a:hover { background:#1a1a2e !important; }
        .leaflet-control-attribution {
          background:rgba(8,8,16,0.8) !important;
          color:rgba(255,255,255,0.3) !important;
          font-size:9px !important;
        }
      `}</style>
    </>
  );
}
