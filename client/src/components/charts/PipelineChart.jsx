import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import useChartTheme from "../../hooks/useChartTheme";

export default function PipelineChart({ data }) {
  const t = useChartTheme();

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 32, left: 8, bottom: 4 }}>
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="name"
          width={88}
          tick={{ fill: t.text, fontSize: 12 }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip contentStyle={t.tooltip} cursor={{ fill: "transparent" }} />
        <Bar dataKey="value" name="Applications" radius={[0, 8, 8, 0]} barSize={22}>
          {data.map((d) => <Cell key={d.name} fill={d.color} />)}
          <LabelList dataKey="value" position="right" fill={t.text} fontSize={12} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}