import { FaFire } from "react-icons/fa";

function InterviewStreak({ streak = 0 }) {
  let message = "Practice every day to build momentum!";
  if (streak >= 30) {
    message = "Phenomenal discipline! You are an interview titan!";
  } else if (streak >= 14) {
    message = "Outstanding consistency! Keep pushing!";
  } else if (streak >= 7) {
    message = "7-day milestone unlocked! Great rhythm.";
  } else if (streak >= 3) {
    message = "Solid streak! Build the daily preparation habit.";
  }

  return (
    <div className="streak-widget-modern">
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div
          style={{
            width: "48px",
            height: "48px",
            borderRadius: "var(--radius-lg)",
            background: "linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)",
            color: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "22px",
            boxShadow: "0 0 20px rgba(245, 158, 11, 0.4)",
            flexShrink: 0,
          }}
        >
          <FaFire />
        </div>

        <div>
          <h2 style={{ fontSize: "16px", fontWeight: "700", color: "#fef3c7", marginBottom: "3px" }}>
            Interview Streak
          </h2>
          <p style={{ fontSize: "12px", color: "#fcd34d" }}>
            {message}
          </p>
        </div>
      </div>

      <div style={{ textAlign: "right" }}>
        <div style={{ fontSize: "32px", fontWeight: "800", color: "#fbbf24", lineHeight: 1 }}>
          {streak}
        </div>
        <span style={{ fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em", color: "#fcd34d" }}>
          {streak === 1 ? "Day" : "Days"}
        </span>
      </div>
    </div>
  );
}

export default InterviewStreak;