import { useState } from "react";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const LANGUAGES = ["English", "Hindi", "Telugu", "Tamil", "Bengali", "Marathi", "Kannada", "Gujarati"];

async function translateAlert(message, language) {
  if (language === "English") return message;
  const prompt = `Translate this emergency alert to ${language}. Keep it short and urgent. Reply ONLY with the translated text, nothing else:\n\n${message}`;
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) }
    );
    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || message;
  } catch { return message; }
}

export default function AlertSystem() {
  const [message, setMessage] = useState("");
  const [selectedLangs, setSelectedLangs] = useState(["English", "Hindi"]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);

  const toggleLang = (lang) => {
    setSelectedLangs(prev => prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]);
  };

  const broadcast = async () => {
    if (!message.trim()) return;
    setLoading(true);
    setResults([]);
    const translations = await Promise.all(
      selectedLangs.map(async lang => ({ lang, text: await translateAlert(message, lang) }))
    );
    setResults(translations);
    setLoading(false);
  };

  return (
    <div className="glass rounded-2xl">
      <div className="px-5 py-3 border-b border-white/10">
        <h3 className="font-bold text-white">📢 Broadcast Alert</h3>
        <p className="text-xs text-slate-400">Send multilingual emergency alerts via Gemini AI</p>
      </div>
      <div className="p-5 space-y-4">
        <textarea rows={3} className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 text-white resize-none text-sm"
          placeholder="Enter emergency alert message..." value={message}
          onChange={e => setMessage(e.target.value)} />
        <div>
          <p className="text-slate-400 text-xs mb-2 uppercase tracking-wide">Broadcast Languages</p>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map(lang => (
              <button key={lang} onClick={() => toggleLang(lang)}
                className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                  selectedLangs.includes(lang)
                    ? "bg-blue-600 border-blue-500 text-white"
                    : "border-white/20 text-slate-400 hover:border-white/40"
                }`}>
                {lang}
              </button>
            ))}
          </div>
        </div>
        <button onClick={broadcast} disabled={!message.trim() || loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl py-3 font-bold text-white">
          {loading ? "🤖 Translating & Broadcasting..." : `📡 Broadcast to ${selectedLangs.length} Languages`}
        </button>
        {results.length > 0 && (
          <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-hide">
            <p className="text-green-400 text-sm font-medium">✅ Alert Broadcast Successfully!</p>
            {results.map(({ lang, text }) => (
              <div key={lang} className="bg-slate-800 rounded-xl p-3">
                <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">🌐 {lang}</p>
                <p className="text-white text-sm">{text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
