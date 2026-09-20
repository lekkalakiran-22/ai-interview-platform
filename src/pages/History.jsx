import { useEffect, useState } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { FaCalendarAlt, FaStar, FaArrowRight } from "react-icons/fa";

function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const loadHistory = () => {
    setLoading(true);
    setError("");
    API.get("/history")
      .then((res) => {
        setHistory(res.data.history || []);
      })
      .catch((err) => {
        console.error("Fetch History Error:", err.message);
        setError("Unable to load interview history. Please check your connection.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    let ignore = false;

    API.get("/history")
      .then((res) => {
        if (!ignore) {
          setHistory(res.data.history || []);
        }
      })
      .catch((err) => {
        if (!ignore) {
          console.error("Fetch History Error:", err.message);
          setError("Unable to load interview history. Please check your connection.");
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const getScoreBadgeClass = (score) => {
    if (score >= 85) return "score-badge high";
    if (score >= 70) return "score-badge mid";
    return "score-badge low";
  };

  return (
    <>
      <Navbar />
      <div className="history-page">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "28px", color: "#f8fafc" }}>Interview History</h1>
            <p style={{ color: "#94a3b8", fontSize: "14px", marginTop: "4px" }}>
              Review past interviews, AI feedback, and progress over time.
            </p>
          </div>

          <button
            className="dashboard-btn"
            onClick={() => navigate("/dashboard")}
            style={{ padding: "10px 18px" }}
          >
            ← Back to Dashboard
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#94a3b8" }}>
            <div style={{ display: "inline-block", width: "36px", height: "36px", border: "3px solid #334155", borderTopColor: "#3b82f6", borderRadius: "50%", animation: "spin 1s linear infinite", marginBottom: "12px" }}></div>
            <p>Loading your interview history...</p>
          </div>
        ) : error ? (
          <div style={{ background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.3)", borderRadius: "10px", padding: "24px", textAlign: "center" }}>
            <p style={{ color: "#f87171", marginBottom: "16px" }}>{error}</p>
            <button onClick={loadHistory} style={{ padding: "8px 18px", background: "#3b82f6", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>
              Retry
            </button>
          </div>
        ) : history.length === 0 ? (
          <div style={{ background: "#1e293b", borderRadius: "12px", padding: "50px 20px", textAlign: "center", border: "1px solid #334155" }}>
            <div style={{ fontSize: "40px", marginBottom: "16px" }}>🎯</div>
            <h3 style={{ color: "#f8fafc", fontSize: "20px", margin: "0 0 8px 0" }}>No Interviews Completed Yet</h3>
            <p style={{ color: "#94a3b8", marginBottom: "20px", maxWidth: "420px", margin: "0 auto 20px auto" }}>
              Start your first AI mock interview now to practice role-specific technical questions and receive detailed evaluation feedback.
            </p>
            <button
              onClick={() => navigate("/interview")}
              style={{ padding: "12px 24px", background: "#3b82f6", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", display: "inline-flex", alignItems: "center", gap: "8px" }}
            >
              Start an Interview <FaArrowRight />
            </button>
          </div>
        ) : (
          history.map((item) => {
            const overall = item.overallScore || 0;
            const technical = item.technicalScore || overall;
            const comm = item.communicationScore || overall;
            const feedbackText = item.feedback || item.aiFeedback || "Evaluation completed.";

            return (
              <div className="history-card" key={item._id} style={{ marginBottom: "20px" }}>
                <div className="history-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <h2 style={{ margin: "0 0 6px 0", color: "#f8fafc" }}>{item.role}</h2>
                    <span style={{ display: "inline-block", background: "#334155", color: "#94a3b8", padding: "2px 10px", borderRadius: "12px", fontSize: "12px", fontWeight: "600" }}>
                      {item.difficulty} Difficulty
                    </span>
                  </div>
                  <span className={getScoreBadgeClass(overall)}>
                    {overall}/100
                  </span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "10px", margin: "16px 0", background: "#0f172a", padding: "12px 16px", borderRadius: "8px" }}>
                  <div>
                    <span style={{ fontSize: "12px", color: "#94a3b8" }}>Technical Score</span>
                    <p style={{ margin: "2px 0 0 0", color: "#38bdf8", fontWeight: "600" }}>{technical}/100</p>
                  </div>
                  <div>
                    <span style={{ fontSize: "12px", color: "#94a3b8" }}>Communication</span>
                    <p style={{ margin: "2px 0 0 0", color: "#34d399", fontWeight: "600" }}>{comm}/100</p>
                  </div>
                  <div>
                    <span style={{ fontSize: "12px", color: "#94a3b8" }}>Completed Date</span>
                    <p style={{ margin: "2px 0 0 0", color: "#cbd5e1", fontSize: "13px", display: "flex", alignItems: "center", gap: "4px" }}>
                      <FaCalendarAlt style={{ fontSize: "11px" }} />
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <p className="feedback" style={{ color: "#94a3b8", fontSize: "14px", lineHeight: "1.6", margin: "0" }}>
                  <strong style={{ color: "#cbd5e1" }}>AI Feedback: </strong>
                  {feedbackText}
                </p>

                <div style={{ marginTop: "16px", display: "flex", justifyContent: "flex-end" }}>
                  <button
                    onClick={() => navigate("/interview")}
                    style={{ background: "transparent", border: "1px solid #3b82f6", color: "#60a5fa", padding: "6px 14px", borderRadius: "6px", cursor: "pointer", fontSize: "13px", display: "inline-flex", alignItems: "center", gap: "6px" }}
                  >
                    <FaStar /> Retake Interview
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}

export default History;