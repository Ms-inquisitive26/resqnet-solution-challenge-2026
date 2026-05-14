import { useState, useEffect } from "react";
import { collection, onSnapshot, query, where, orderBy } from "firebase/firestore";
import { db } from "./firebase/config";
import StatCard from "./components/StatCard";
import CrisisMap from "./components/CrisisMap";
import IncidentList from "./components/IncidentList";
import ReportForm from "./components/ReportForm";
import AlertSystem from "./components/AlertSystem";

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [showReport, setShowReport] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    const q = query(collection(db, "incidents"), where("status", "==", "active"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setIncidents(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, []);

  const stats = {
    critical: incidents.filter(i => i.triage?.severity === "critical").length,
    high: incidents.filter(i => i.triage?.severity === "high").length,
    totalAffected: incidents.reduce((sum, i) => sum + (i.injured || 0), 0),
    resourcesNeeded: [...new Set(incidents.flatMap(i => i.triage?.resources || []))].length,
  };

  const notify = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="glass border-b border-white/10 px-6 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center text-xl">🆘</div>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight">ResQNet</h1>
              <p className="text-xs text-slate-400">AI-Powered Crisis Response Platform</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-green-500/20 border border-green-500/30 rounded-full px-3 py-1">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              <span className="text-green-300 text-xs font-medium">LIVE</span>
            </div>
            <button onClick={() => setShowReport(true)}
              className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2 rounded-xl text-sm transition-colors">
              🚨 Report Crisis
            </button>
          </div>
        </div>
      </header>

      {/* Nav Tabs */}
      <div className="border-b border-white/10 px-6">
        <div className="max-w-7xl mx-auto flex gap-1">
          {[["dashboard", "📊 Dashboard"], ["alerts", "📢 Alerts"], ["about", "ℹ️ About"]].map(([id, label]) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === id ? "border-red-500 text-white" : "border-transparent text-slate-400 hover:text-white"
              }`}>{label}</button>
          ))}
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-6">
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon="🔴" label="Critical Incidents" value={stats.critical} color="bg-red-500/20" sub="Needs immediate attention" />
              <StatCard icon="🟠" label="High Severity" value={stats.high} color="bg-orange-500/20" sub="Actively monitored" />
              <StatCard icon="👥" label="People Affected" value={stats.totalAffected.toLocaleString()} color="bg-blue-500/20" sub="Total across all incidents" />
              <StatCard icon="🚑" label="Resources Flagged" value={stats.resourcesNeeded} color="bg-purple-500/20" sub="Unique resource types" />
            </div>

            {/* Map + Incidents */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <CrisisMap incidents={incidents} />
              </div>
              <div>
                <IncidentList incidents={incidents} />
              </div>
            </div>
          </div>
        )}

        {activeTab === "alerts" && (
          <div className="max-w-2xl mx-auto">
            <AlertSystem />
          </div>
        )}

        {activeTab === "about" && (
          <div className="max-w-3xl mx-auto glass rounded-2xl p-8 space-y-6">
            <div className="text-center">
              <div className="text-6xl mb-4">🆘</div>
              <h2 className="text-3xl font-black text-white mb-2">ResQNet</h2>
              <p className="text-slate-400">AI-Powered Crisis Coordination Platform</p>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                ["🗺️", "Live Crisis Map", "Real-time incident visualization across India with severity markers"],
                ["🤖", "Gemini AI Triage", "Automatic severity scoring and resource allocation using Google Gemini"],
                ["📢", "Multilingual Alerts", "Broadcast emergency alerts in 8+ Indian languages instantly"],
                ["🔥", "Firebase Real-time", "Live incident tracking with sub-second updates across all devices"],
              ].map(([icon, title, desc]) => (
                <div key={title} className="bg-slate-800/50 rounded-xl p-4">
                  <p className="text-2xl mb-2">{icon}</p>
                  <p className="font-bold text-white mb-1">{title}</p>
                  <p className="text-slate-400 text-sm">{desc}</p>
                </div>
              ))}
            </div>
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
              <p className="text-blue-300 text-sm font-medium mb-1">🏆 Google Solution Challenge 2026</p>
              <p className="text-slate-400 text-sm">Built for the Rapid Crisis Response track. Addresses UN SDG 11 (Sustainable Cities) and SDG 13 (Climate Action).</p>
            </div>
          </div>
        )}
      </main>

      {/* Notification Toast */}
      {notification && (
        <div className="fixed bottom-6 right-6 bg-green-600 text-white px-5 py-3 rounded-xl shadow-xl z-50 font-medium">
          ✅ {notification}
        </div>
      )}

      {/* Report Modal */}
      {showReport && (
        <ReportForm onClose={() => setShowReport(false)} onReported={() => notify("Incident reported & AI triaged!")} />
      )}
    </div>
  );
}
