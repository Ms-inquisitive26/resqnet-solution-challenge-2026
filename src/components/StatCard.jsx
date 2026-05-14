export default function StatCard({ icon, label, value, sub, color }) {
  return (
    <div className="glass rounded-2xl p-5 flex items-center gap-4">
      <div className={`text-3xl w-14 h-14 flex items-center justify-center rounded-xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-slate-400 text-sm">{label}</p>
        <p className="text-3xl font-bold text-white">{value}</p>
        {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}
