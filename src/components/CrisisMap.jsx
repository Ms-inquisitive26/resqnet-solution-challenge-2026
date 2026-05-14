import { useEffect, useRef } from "react";
import L from "leaflet";

const SEVERITY_EMOJI = { critical: "🔴", high: "🟠", medium: "🟡", low: "🟢" };
const CRISIS_EMOJI = { Flood: "🌊", Earthquake: "🌍", Fire: "🔥", "Medical Emergency": "🏥", Landslide: "⛰️", Cyclone: "🌀", "Building Collapse": "🏚️", Other: "⚠️" };

export default function CrisisMap({ incidents }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    if (!mapInstance.current) {
      mapInstance.current = L.map(mapRef.current, {
        center: [20.5937, 78.9629],
        zoom: 5,
        zoomControl: true,
      });
      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        attribution: "© CartoDB",
        maxZoom: 19,
      }).addTo(mapInstance.current);
    }

    // Clear old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    incidents.forEach((inc) => {
      if (!inc.lat || !inc.lng) return;
      const emoji = CRISIS_EMOJI[inc.type] || "⚠️";
      const sev = inc.triage?.severity || "medium";
      const icon = L.divIcon({
        html: `<div class="crisis-marker severity-${sev}" title="${inc.type}">${emoji}</div>`,
        className: "",
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });
      const marker = L.marker([inc.lat, inc.lng], { icon }).addTo(mapInstance.current);
      marker.bindPopup(`
        <div style="background:#1e293b;color:#f1f5f9;padding:12px;border-radius:12px;min-width:200px;font-family:sans-serif;">
          <div style="font-size:1.5rem;margin-bottom:4px">${emoji} ${inc.type}</div>
          <div style="font-size:0.75rem;color:#94a3b8;margin-bottom:8px">${new Date(inc.createdAt?.seconds * 1000).toLocaleString()}</div>
          <div style="font-size:0.875rem;margin-bottom:8px">${inc.description}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <span style="background:#ef4444;padding:2px 8px;border-radius:20px;font-size:0.75rem;font-weight:bold">${SEVERITY_EMOJI[sev]} ${sev?.toUpperCase()}</span>
            <span style="background:#334155;padding:2px 8px;border-radius:20px;font-size:0.75rem">👥 ${inc.injured || 0} affected</span>
          </div>
          ${inc.triage?.immediateAction ? `<div style="margin-top:8px;font-size:0.75rem;color:#fbbf24">⚡ ${inc.triage.immediateAction}</div>` : ""}
        </div>
      `, { className: "dark-popup" });
      markersRef.current.push(marker);
    });
  }, [incidents]);

  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3 border-b border-white/10">
        <h3 className="font-bold text-white">🗺️ Live Crisis Map</h3>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span>🔴 Critical</span><span>🟠 High</span><span>🟡 Medium</span><span>🟢 Low</span>
        </div>
      </div>
      <div ref={mapRef} style={{ height: "420px", width: "100%" }} />
    </div>
  );
}
