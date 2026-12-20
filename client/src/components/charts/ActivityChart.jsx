import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import useChartTheme from "../../hooks/useChartTheme";

export default function ActivityChart({ data }) {
  const t = useChartTheme();
  const tick = { fill: t.text, fontSize: 12 };

  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={t.primary} stopOpacity={0.35} />
            <stop offset="95%" stopColor={t.primary} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={t.grid} vertical={false} />
        <XAxis dataKey="month" tick={tick} tickLine={false} axisLine={false} />
        <YAxis allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={t.tooltip} cursor={{ stroke: t.grid }} />
        <Area
          type="monotone"
          dataKey="applications"
          name="Applications"
          stroke={t.primary}
          strokeWidth={2.5}
          fill="url(#activityFill)"
          activeDot={{ r: 5 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}