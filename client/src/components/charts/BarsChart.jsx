import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import useChartTheme from "../../hooks/useChartTheme";

// Simple vertical bar chart: data = [{ month, <dataKey> }]
export default function BarsChart({ data, dataKey, name, color }) {
  const t = useChartTheme();
  const tick = { fill: t.text, fontSize: 12 };

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
        <XAxis dataKey="month" tick={tick} tickLine={false} axisLine={false} />
        <YAxis allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={t.tooltip} cursor={{ fill: "transparent" }} />
        <Bar dataKey={dataKey} name={name} fill={color || t.primary} radius={[6, 6, 0, 0]} maxBarSize={44} />
      </BarChart>
    </ResponsiveContainer>
  );
}