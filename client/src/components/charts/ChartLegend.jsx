export default function ChartLegend({ data }) {
  return (
    <ul className="legend">
      {data.map((d) => (
        <li key={d.name}>
          <span><i style={{ background: d.color }} />{d.name}</span>
          <strong>{d.value}</strong>
        </li>
      ))}
    </ul>
  );
}