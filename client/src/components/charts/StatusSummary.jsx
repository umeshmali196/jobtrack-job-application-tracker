export default function StatusSummary({ data }) {
  return (
    <ul className="summary-list">
      {data.map((d) => (
        <li key={d.name}>
          <div className="summary-row">
            <span className="summary-name">
              <i style={{ background: d.color }} /> {d.name}
            </span>
            <span className="summary-count">
              <strong>{d.value}</strong> <em>{d.percent}%</em>
            </span>
          </div>
          <div className="summary-track">
            <div className="summary-bar" style={{ width: `${d.percent}%`, background: d.color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}