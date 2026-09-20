
function ScoreGauge({
  score = 0,
  size = 140,
  strokeWidth = 10,
  label = "Overall Score",
  showLabel = true,
  sublabel = "",
}) {
  const validScore = Math.min(100, Math.max(0, Math.round(Number(score) || 0)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (validScore / 100) * circumference;

  let strokeColor = "#ef4444";
  let glowColor = "rgba(239, 68, 68, 0.25)";
  if (validScore >= 75) {
    strokeColor = "#10b981";
    glowColor = "rgba(16, 185, 129, 0.25)";
  } else if (validScore >= 50) {
    strokeColor = "#f59e0b";
    glowColor = "rgba(245, 158, 11, 0.25)";
  }

  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#1e293b"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            style={{
              transition: "stroke-dashoffset 1s cubic-bezier(0.16, 1, 0.3, 1)",
              filter: `drop-shadow(0 0 8px ${glowColor})`,
            }}
          />
        </svg>
        {/* Center Text */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <span style={{ fontSize: size * 0.25, fontWeight: "800", color: "#f8fafc", lineHeight: 1 }}>
            {validScore}%
          </span>
          {sublabel && (
            <span style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
              {sublabel}
            </span>
          )}
        </div>
      </div>
      {showLabel && label && (
        <span style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-secondary)" }}>
          {label}
        </span>
      )}
    </div>
  );
}

export default ScoreGauge;
