import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div
        style={{
          background: "rgba(15, 23, 42, 0.95)",
          backdropFilter: "blur(12px)",
          border: "1px solid rgba(99, 102, 241, 0.3)",
          borderRadius: "var(--radius-md)",
          padding: "10px 14px",
          boxShadow: "var(--shadow-lg)",
        }}
      >
        <div style={{ fontSize: "12px", color: "var(--text-dim)", marginBottom: "4px" }}>
          Interview #{data.interview} {data.date ? `• ${data.date}` : ""}
        </div>
        {data.role && (
          <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-primary)", marginBottom: "4px" }}>
            {data.role}
          </div>
        )}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "14px", fontWeight: "700", color: "#818cf8" }}>
            Overall Score: {data.score}%
          </span>
        </div>
      </div>
    );
  }
  return null;
};

function PerformanceChart({ data }) {
  return (
    <div className="dash-card">
      <div className="dash-card-header">
        <div>
          <h2>Performance Trajectory</h2>
          <p>Score progression across completed interview simulations</p>
        </div>
      </div>

      {(!data || data.length === 0) ? (
        <div style={{ padding: "40px 20px", textAlign: "center", color: "var(--text-muted)", fontSize: "14px" }}>
          Complete your first mock interview to view score trajectory.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" vertical={false} />
            <XAxis
              dataKey="interview"
              tickFormatter={(val) => `#${val}`}
              stroke="#64748b"
              fontSize={12}
              tickLine={false}
              axisLine={{ stroke: "rgba(255, 255, 255, 0.08)" }}
            />
            <YAxis
              domain={[0, 100]}
              stroke="#64748b"
              fontSize={12}
              tickLine={false}
              axisLine={{ stroke: "rgba(255, 255, 255, 0.08)" }}
              ticks={[0, 25, 50, 75, 100]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="score"
              stroke="#6366f1"
              strokeWidth={3}
              dot={{ r: 4, fill: "#6366f1", stroke: "#0f172a", strokeWidth: 2 }}
              activeDot={{ r: 6, fill: "#818cf8", stroke: "#ffffff", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default PerformanceChart;