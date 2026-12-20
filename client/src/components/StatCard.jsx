export default function StatCard({ icon: Icon, label, value, hint, color }) {
  return (
    <div className="card stat-card" style={{ "--tone": color }}>
      <div className="stat-icon"><Icon size={20} /></div>
      <div className="stat-body">
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{value}</strong>
        <span className="stat-hint">{hint}</span>
      </div>
    </div>
  );
}