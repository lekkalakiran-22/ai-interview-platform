import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

function DashboardChart({ data }) {
  return (
    <div className="chart-card">
      <div className="chart-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "10px" }}>
        <div>
          <h2>Platform Growth & Activity</h2>
          <p>Monthly trends of registered users vs. completed interviews</p>
        </div>
        <div style={{ display: "flex", gap: "16px", fontSize: "12px", fontWeight: "600" }}>
          <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "#a78bfa" }}>
            <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#a78bfa" }}></span>
            Users
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "#34d399" }}>
            <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#34d399" }}></span>
            Interviews
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" vertical={false} />
          <XAxis
            dataKey="month"
            stroke="var(--text-dim)"
            tick={{ fill: "var(--text-muted)", fontSize: 12 }}
            axisLine={{ stroke: "rgba(255, 255, 255, 0.1)" }}
            tickLine={false}
          />
          <YAxis
            stroke="var(--text-dim)"
            tick={{ fill: "var(--text-muted)", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(15, 23, 42, 0.95)",
              borderColor: "rgba(139, 92, 246, 0.3)",
              borderRadius: "10px",
              boxShadow: "0 10px 25px rgba(0, 0, 0, 0.5)",
              color: "#f8fafc",
              fontSize: "13px"
            }}
            labelStyle={{ fontWeight: "600", color: "#c4b5fd", marginBottom: "4px" }}
          />
          <Line
            type="monotone"
            dataKey="users"
            name="Users"
            stroke="#a78bfa"
            strokeWidth={3}
            dot={{ r: 4, fill: "#a78bfa", strokeWidth: 0 }}
            activeDot={{ r: 6, fill: "#c4b5fd" }}
          />
          <Line
            type="monotone"
            dataKey="interviews"
            name="Interviews"
            stroke="#34d399"
            strokeWidth={3}
            dot={{ r: 4, fill: "#34d399", strokeWidth: 0 }}
            activeDot={{ r: 6, fill: "#6ee7b7" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default DashboardChart;