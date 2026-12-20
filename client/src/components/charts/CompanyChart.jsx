import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import useChartTheme from "../../hooks/useChartTheme";

const short = (s) => (s.length > 16 ? `${s.slice(0, 15)}…` : s);

export default function CompanyChart({ data }) {
  const t = useChartTheme();
  const height = Math.max(180, data.length * 42 + 20);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 32, left: 8, bottom: 4 }}>
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="name"
          width={118}
          tickFormatter={short}
          tick={{ fill: t.text, fontSize: 12 }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip contentStyle={t.tooltip} cursor={{ fill: "transparent" }} />
        <Bar dataKey="value" name="Applications" fill={t.primary} radius={[0, 8, 8, 0]} barSize={20}>
          <LabelList dataKey="value" position="right" fill={t.text} fontSize={12} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}