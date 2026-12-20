import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import useChartTheme from "../../hooks/useChartTheme";

export default function StatusDonut({ data, total }) {
  const t = useChartTheme();
  const visible = data.filter((d) => d.value > 0);

  return (
    <div className="donut-wrap">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Tooltip contentStyle={t.tooltip} />
          <Pie
            data={visible}
            dataKey="value"
            nameKey="name"
            innerRadius={64}
            outerRadius={92}
            paddingAngle={visible.length > 1 ? 3 : 0}
            stroke="none"
          >
            {visible.map((d) => <Cell key={d.name} fill={d.color} />)}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="donut-center">
        <strong>{total}</strong>
        <span>Total</span>
      </div>
    </div>
  );
}