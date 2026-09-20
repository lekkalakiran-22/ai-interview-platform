

function SkillProgress({ skills = [] }) {
  const getProgressGradient = (score) => {
    if (score >= 80) return "linear-gradient(90deg, #10b981 0%, #059669 100%)";
    if (score >= 60) return "linear-gradient(90deg, #6366f1 0%, #4f46e5 100%)";
    return "linear-gradient(90deg, #f59e0b 0%, #d97706 100%)";
  };

  return (
    <div className="dash-card">
      <div className="dash-card-header">
        <div>
          <h2>Skill Competency</h2>
          <p>Proficiency across evaluated technical domains</p>
        </div>
      </div>

      {skills.length === 0 ? (
        <div style={{ color: "var(--text-muted)", fontSize: "14px", textAlign: "center", padding: "20px 0" }}>
          No evaluated roles recorded yet.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {skills.map((skill) => (
            <div key={skill.role}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                <span style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)" }}>
                  {skill.role}
                </span>
                <span style={{ fontSize: "12px", fontWeight: "700", color: "var(--text-primary)" }}>
                  {skill.score}%
                </span>
              </div>

              <div
                style={{
                  width: "100%",
                  height: "8px",
                  background: "rgba(255, 255, 255, 0.06)",
                  borderRadius: "var(--radius-full)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${skill.score}%`,
                    height: "100%",
                    background: getProgressGradient(skill.score),
                    borderRadius: "var(--radius-full)",
                    transition: "width 0.6s ease-out",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SkillProgress;