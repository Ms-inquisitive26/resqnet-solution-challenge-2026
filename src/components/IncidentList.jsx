const SEVERITY_STYLES = {
  critical: { badge: "bg-red-500/20 text-red-300 border-red-500/30", dot: "bg-red-500 animate-pulse" },
  high:     { badge: "bg-orange-500/20 text-orange-300 border-orange-500/30", dot: "bg-orange-500" },
  medium:   { badge: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30", dot: "bg-yellow-500" },
  low:      { badge: "bg-green-500/20 text-green-300 border-green-500/30", dot: "bg-green-500" },
};

const CRISIS_EMOJI = { Flood:"🌊", Earthquake:"🌍", Fire:"🔥", "Medical Emergency":"🏥", Landslide:"⛰️", Cyclone:"🌀", "Building Collapse":"🏚️", Other:"⚠️" };

export default function IncidentList({ incidents }) {
  const sorted = [...incidents].sort((a, b) => (b.triage?.score || 0) - (a.triage?.score || 0));

  return (
    <div className="glass rounded-2xl flex flex-col" style={{ maxHeight: 500 }}>
      <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between">
        <h3 className="font-bold text-white">🚨 Active Incidents</h3>
        <span className="text-xs text-slate-400">{incidents.length} total</span>
      </div>
      <div className="overflow-y-auto scrollbar-hide divide-y divide-white/5 flex-1">
        {sorted.length === 0 && (
          <div className="p-8 text-center text-slate-500">
            <p className="text-4xl mb-2">✅</p>
            <p>No active incidents</p>
          </div>
        )}
        {sorted.map((inc, i) => {
          const sev = inc.triage?.severity || "medium";
          const style = SEVERITY_STYLES[sev] || SEVERITY_STYLES.medium;
          const emoji = CRISIS_EMOJI[inc.type] || "⚠️";
          const time = inc.createdAt?.seconds
            ? new Date(inc.createdAt.seconds * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "Now";

          return (
            <div key={i} className="px-5 py-4 hover:bg-white/5 transition-colors">
              <div className="flex items-start gap-3">
                <div className={`w-2.5 h-2.5 rounded-full mt-2 flex-shrink-0 ${style.dot}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-white font-medium">{emoji} {inc.type}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-bold ${style.badge}`}>
                      {sev?.toUpperCase()} {inc.triage?.score ? `· ${inc.triage.score}/10` : ""}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm line-clamp-2">{inc.description}</p>
                  {inc.triage?.immediateAction && (
                    <p className="text-orange-300 text-xs mt-1">⚡ {inc.triage.immediateAction}</p>
                  )}
                  <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                    <span>📍 {inc.lat?.toFixed(2)}, {inc.lng?.toFixed(2)}</span>
                    <span>👥 {inc.injured || 0} affected</span>
                    <span>🕐 {time}</span>
                    {inc.language && <span>🌐 {inc.language}</span>}
                  </div>
                  {inc.triage?.resources?.length > 0 && (
                    <div className="flex gap-1 mt-2 flex-wrap">
                      {inc.triage.resources.map(r => (
                        <span key={r} className="text-xs bg-slate-700 text-slate-300 rounded px-2 py-0.5">{r}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
