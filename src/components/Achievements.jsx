import {
  FaMedal,
  FaFire,
  FaStar,
  FaRocket,
  FaCheckCircle,
} from "react-icons/fa";

function Achievements({ stats = {} }) {
  const allBadges = [
    {
      id: "first",
      title: "First Step",
      desc: "Complete your first interview",
      icon: <FaRocket />,
      unlocked: (stats.totalInterviews || 0) >= 1,
      color: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
    },
    {
      id: "high-score",
      title: "High Scorer",
      desc: "Score 90% or higher",
      icon: <FaStar />,
      unlocked: (stats.bestScore || 0) >= 90,
      color: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
    },
    {
      id: "streak",
      title: "Consistency Champion",
      desc: "Reach a 7-day practice streak",
      icon: <FaFire />,
      unlocked: (stats.streak || 0) >= 7,
      color: "linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)",
    },
    {
      id: "explorer",
      title: "Seasoned Engineer",
      desc: "Complete 10+ mock sessions",
      icon: <FaMedal />,
      unlocked: (stats.totalInterviews || 0) >= 10,
      color: "linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)",
    },
  ];

  const unlockedCount = allBadges.filter((b) => b.unlocked).length;

  return (
    <div className="dash-card">
      <div className="dash-card-header">
        <div>
          <h2>Achievements</h2>
          <p>
            {unlockedCount} of {allBadges.length} milestones unlocked
          </p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px" }}>
        {allBadges.map((badge) => (
          <div
            key={badge.id}
            style={{
              padding: "14px",
              borderRadius: "var(--radius-lg)",
              background: badge.unlocked ? "rgba(255, 255, 255, 0.03)" : "rgba(255, 255, 255, 0.01)",
              border: `1px solid ${badge.unlocked ? "rgba(99, 102, 241, 0.25)" : "var(--border-subtle)"}`,
              opacity: badge.unlocked ? 1 : 0.5,
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              position: "relative",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "var(--radius-md)",
                  background: badge.unlocked ? badge.color : "rgba(255, 255, 255, 0.05)",
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "16px",
                  boxShadow: badge.unlocked ? "0 2px 10px rgba(0,0,0,0.3)" : "none",
                }}
              >
                {badge.icon}
              </div>
              {badge.unlocked && (
                <FaCheckCircle style={{ color: "var(--success)", fontSize: "14px" }} />
              )}
            </div>

            <div>
              <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-primary)" }}>
                {badge.title}
              </div>
              <div style={{ fontSize: "11px", color: "var(--text-dim)", marginTop: "2px" }}>
                {badge.desc}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Achievements;