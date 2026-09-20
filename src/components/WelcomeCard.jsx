import { useNavigate } from "react-router-dom";
import { SERVER_URL } from "../api/axios";
import {
  FaArrowRight,
  FaRocket,
  FaHistory,
} from "react-icons/fa";
import Button from "./ui/Button";

function WelcomeCard({ user }) {
  const navigate = useNavigate();
  const hour = new Date().getHours();

  let greeting = "Good Evening";
  if (hour < 12) greeting = "Good Morning";
  else if (hour < 17) greeting = "Good Afternoon";

  return (
    <section className="welcome-hero animate-fade-in">
      <div className="welcome-hero-content">
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          padding: "4px 12px",
          borderRadius: "var(--radius-full)",
          background: "rgba(99, 102, 241, 0.15)",
          border: "1px solid rgba(99, 102, 241, 0.3)",
          color: "#a5b4fc",
          fontSize: "12px",
          fontWeight: "600",
          marginBottom: "14px",
        }}>
          <FaRocket style={{ fontSize: "11px" }} />
          <span>AI-Powered Technical Assessment</span>
        </div>

        <h1>
          {greeting}, <span style={{
            background: "linear-gradient(135deg, #a5b4fc 0%, #6366f1 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>{user?.name}</span> 👋
        </h1>

        <p>
          Simulate realistic technical interviews with adaptive AI, receive granular engineering feedback, and elevate your interview readiness.
        </p>

        <div className="welcome-hero-actions">
          <Button
            variant="primary"
            size="md"
            iconRight={FaArrowRight}
            onClick={() => navigate("/interview")}
          >
            Start Mock Interview
          </Button>

          <Button
            variant="secondary"
            size="md"
            icon={FaHistory}
            onClick={() => navigate("/history")}
          >
            View History
          </Button>
        </div>
      </div>

      <div style={{ position: "relative", zIndex: 2 }}>
        {user?.profileImage ? (
          <img
            src={`${SERVER_URL}/uploads/profile/${user.profileImage}`}
            alt="Profile"
            style={{
              width: "88px",
              height: "88px",
              borderRadius: "50%",
              objectFit: "cover",
              border: "3px solid var(--primary)",
              boxShadow: "0 0 25px rgba(99, 102, 241, 0.35)",
            }}
          />
        ) : (
          <div
            style={{
              width: "88px",
              height: "88px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
              color: "#ffffff",
              fontSize: "36px",
              fontWeight: "700",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 25px rgba(99, 102, 241, 0.35)",
              border: "3px solid rgba(255, 255, 255, 0.15)",
            }}
          >
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>
        )}
      </div>
    </section>
  );
}

export default WelcomeCard;