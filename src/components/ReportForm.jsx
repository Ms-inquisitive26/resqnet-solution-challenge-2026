import { useState } from "react";
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { db } from "../firebase/config";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const CRISIS_TYPES = ["Flood", "Earthquake", "Fire", "Medical Emergency", "Landslide", "Cyclone", "Building Collapse", "Other"];
const LANGUAGES = ["English", "Hindi", "Telugu", "Tamil", "Bengali", "Marathi"];

async function triageWithGemini(description, crisisType, injured) {
  const prompt = `You are an emergency crisis triage AI. Analyze this incident and respond with ONLY valid JSON.
Crisis Type: ${crisisType}
Description: ${description}
People Injured/Affected: ${injured}

Respond with this exact JSON:
{
  "severity": "critical|high|medium|low",
  "score": <number 1-10>,
  "summary": "<1 sentence summary>",
  "resources": ["<resource1>", "<resource2>", "<resource3>"],
  "immediateAction": "<one urgent action>"
}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      }
    );
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const clean = text.replace(/```json|```/g, "").trim();
    return JSON.parse(clean);
  } catch {
    return { severity: "high", score: 7, summary: "Triage pending review.", resources: ["Ambulance", "Police", "Fire Brigade"], immediateAction: "Dispatch nearest unit immediately." };
  }
}

const SEVERITY_COLORS = {
  critical: "bg-red-500",
  high: "bg-orange-500",
  medium: "bg-yellow-500",
  low: "bg-green-500",
};

export default function ReportForm({ onClose, onReported }) {
  const [form, setForm] = useState({ type: "Flood", description: "", injured: "", lat: "", lng: "", language: "English", reporter: "" });
  const [loading, setLoading] = useState(false);
  const [triage, setTriage] = useState(null);
  const [step, setStep] = useState(1);

  const handleLocate = () => {
    navigator.geolocation.getCurrentPosition((pos) => {
      setForm(f => ({ ...f, lat: pos.coords.latitude.toFixed(5), lng: pos.coords.longitude.toFixed(5) }));
    });
  };

  const handleSubmit = async () => {
    setLoading(true);
    const triageResult = await triageWithGemini(form.description, form.type, form.injured);
    setTriage(triageResult);
    setStep(2);
    setLoading(false);
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await addDoc(collection(db, "incidents"), {
        ...form,
        lat: parseFloat(form.lat),
        lng: parseFloat(form.lng),
        injured: parseInt(form.injured) || 0,
        triage,
        status: "active",
        createdAt: Timestamp.now(),
      });
      onReported?.();
      onClose();
    } catch (e) {
      alert("Failed to save. Check Firebase config.");
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto scrollbar-hide">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div>
            <h2 className="text-xl font-bold text-white">🚨 Report Crisis</h2>
            <p className="text-slate-400 text-sm">Step {step} of 2 — {step === 1 ? "Incident Details" : "AI Triage Result"}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-2xl">×</button>
        </div>

        {step === 1 && (
          <div className="p-6 space-y-4">
            <div>
              <label className="text-slate-300 text-sm font-medium block mb-1">Crisis Type</label>
              <select className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white"
                value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                {CRISIS_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-slate-300 text-sm font-medium block mb-1">Description</label>
              <textarea rows={3} className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white resize-none"
                placeholder="Describe what you see..." value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-300 text-sm font-medium block mb-1">People Affected</label>
                <input type="number" className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white"
                  placeholder="Estimated count" value={form.injured}
                  onChange={e => setForm(f => ({ ...f, injured: e.target.value }))} />
              </div>
              <div>
                <label className="text-slate-300 text-sm font-medium block mb-1">Reporter Name</label>
                <input type="text" className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white"
                  placeholder="Optional" value={form.reporter}
                  onChange={e => setForm(f => ({ ...f, reporter: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="text-slate-300 text-sm font-medium block mb-1">Location</label>
              <div className="flex gap-2">
                <input type="text" className="flex-1 bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white"
                  placeholder="Lat" value={form.lat} onChange={e => setForm(f => ({ ...f, lat: e.target.value }))} />
                <input type="text" className="flex-1 bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white"
                  placeholder="Lng" value={form.lng} onChange={e => setForm(f => ({ ...f, lng: e.target.value }))} />
                <button onClick={handleLocate} className="bg-blue-600 hover:bg-blue-700 px-4 rounded-xl text-white text-sm font-medium">📍 Auto</button>
              </div>
            </div>
            <div>
              <label className="text-slate-300 text-sm font-medium block mb-1">Alert Language</label>
              <select className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white"
                value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))}>
                {LANGUAGES.map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <button onClick={handleSubmit} disabled={!form.description || !form.lat || loading}
              className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-xl py-3 font-bold text-white mt-2">
              {loading ? "🤖 Running AI Triage..." : "🤖 Run AI Triage →"}
            </button>
          </div>
        )}

        {step === 2 && triage && (
          <div className="p-6 space-y-4">
            <div className={`${SEVERITY_COLORS[triage.severity]} rounded-2xl p-5 text-white text-center`}>
              <p className="text-sm uppercase tracking-widest opacity-80">AI Severity Score</p>
              <p className="text-6xl font-black my-2">{triage.score}<span className="text-2xl">/10</span></p>
              <p className="text-xl font-bold uppercase">{triage.severity}</p>
            </div>
            <div className="glass rounded-xl p-4">
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Summary</p>
              <p className="text-white">{triage.summary}</p>
            </div>
            <div className="glass rounded-xl p-4">
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-2">⚡ Immediate Action</p>
              <p className="text-orange-300 font-medium">{triage.immediateAction}</p>
            </div>
            <div className="glass rounded-xl p-4">
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-2">🚑 Resources Needed</p>
              <div className="flex flex-wrap gap-2">
                {triage.resources?.map(r => (
                  <span key={r} className="bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full px-3 py-1 text-sm">{r}</span>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 border border-white/20 rounded-xl py-3 text-slate-300 hover:bg-white/5">← Edit</button>
              <button onClick={handleConfirm} disabled={loading}
                className="flex-1 bg-red-600 hover:bg-red-700 rounded-xl py-3 font-bold text-white">
                {loading ? "Saving..." : "✅ Confirm & Alert"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
