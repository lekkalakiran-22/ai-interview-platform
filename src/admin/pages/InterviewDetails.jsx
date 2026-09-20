import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AdminAPI from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";
import { FaArrowLeft, FaCheckCircle, FaExclamationTriangle, FaLightbulb } from "react-icons/fa";

function InterviewDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    AdminAPI.get(`/admin/interviews/${id}`)
      .then((res) => {
        if (!ignore) {
          setInterview(res.data.interview);
        }
      })
      .catch((err) => {
        if (!ignore) {
          console.error("Admin Interview Details Error:", err.message);
          setError("Failed to load interview details.");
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
  }, [id]);

  if (loading) {
    return (
      <AdminLayout>
        <div style={{ textAlign: "center", padding: "80px 20px", color: "#94a3b8" }}>
          <div style={{ display: "inline-block", width: "36px", height: "36px", border: "3px solid #334155", borderTopColor: "#3b82f6", borderRadius: "50%", animation: "spin 1s linear infinite", marginBottom: "16px" }}></div>
          <p>Loading interview details...</p>
        </div>
      </AdminLayout>
    );
  }

  if (error || !interview) {
    return (
      <AdminLayout>
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <p style={{ color: "#ef4444", marginBottom: "16px" }}>{error || "Interview record not found."}</p>
          <button
            onClick={() => navigate("/admin/interviews")}
            style={{ padding: "8px 18px", borderRadius: "8px", background: "#334155", color: "#fff", border: "none", cursor: "pointer" }}
          >
            &larr; Back to Interviews
          </button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <button
          onClick={() => navigate("/admin/interviews")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            background: "transparent",
            border: "1px solid #334155",
            color: "#94a3b8",
            padding: "8px 14px",
            borderRadius: "8px",
            cursor: "pointer",
            marginBottom: "20px",
            fontSize: "14px"
          }}
        >
          <FaArrowLeft /> Back to Interviews
        </button>

        {/* Header Card */}
        <div className="details-card" style={{ marginBottom: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "16px" }}>
            <div>
              <h1 style={{ margin: "0 0 6px", fontSize: "24px", color: "#f8fafc" }}>
                {interview.role} Interview
              </h1>
              <p style={{ color: "#94a3b8", margin: 0, fontSize: "14px" }}>
                Candidate: <strong style={{ color: "#e2e8f0" }}>{interview.user?.name || "N/A"}</strong> ({interview.user?.email || "No email"})
              </p>
              <p style={{ color: "#64748b", margin: "4px 0 0", fontSize: "13px" }}>
                Completed on {interview.createdAt ? new Date(interview.createdAt).toLocaleString() : "N/A"} • Difficulty: <span style={{ textTransform: "capitalize" }}>{interview.difficulty || "standard"}</span>
              </p>
            </div>

            {/* Score Badges */}
            <div style={{ display: "flex", gap: "12px" }}>
              <div style={{ background: "#0f172a", border: "1px solid #334155", borderRadius: "10px", padding: "12px 18px", textAlign: "center" }}>
                <div style={{ fontSize: "22px", fontWeight: "bold", color: "#3b82f6" }}>{interview.overallScore ?? 0}%</div>
                <div style={{ fontSize: "11px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.5px" }}>Overall</div>
              </div>
              {interview.technicalScore !== undefined && (
                <div style={{ background: "#0f172a", border: "1px solid #334155", borderRadius: "10px", padding: "12px 18px", textAlign: "center" }}>
                  <div style={{ fontSize: "22px", fontWeight: "bold", color: "#10b981" }}>{interview.technicalScore}%</div>
                  <div style={{ fontSize: "11px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.5px" }}>Technical</div>
                </div>
              )}
              {interview.communicationScore !== undefined && (
                <div style={{ background: "#0f172a", border: "1px solid #334155", borderRadius: "10px", padding: "12px 18px", textAlign: "center" }}>
                  <div style={{ fontSize: "22px", fontWeight: "bold", color: "#8b5cf6" }}>{interview.communicationScore}%</div>
                  <div style={{ fontSize: "11px", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.5px" }}>Communication</div>
                </div>
              )}
            </div>
          </div>

          {/* AI Feedback */}
          {interview.feedback && (
            <div style={{ marginTop: "20px", padding: "16px", background: "rgba(59, 130, 246, 0.08)", border: "1px solid rgba(59, 130, 246, 0.2)", borderRadius: "8px" }}>
              <h4 style={{ margin: "0 0 6px", color: "#60a5fa", display: "flex", alignItems: "center", gap: "8px", fontSize: "15px" }}>
                <FaCheckCircle /> AI Assessment Summary
              </h4>
              <p style={{ margin: 0, color: "#cbd5e1", fontSize: "14px", lineHeight: "1.6" }}>
                {interview.feedback}
              </p>
            </div>
          )}

          {/* Improvements */}
          {Array.isArray(interview.improvements) && interview.improvements.length > 0 && (
            <div style={{ marginTop: "16px", padding: "16px", background: "rgba(245, 158, 11, 0.08)", border: "1px solid rgba(245, 158, 11, 0.2)", borderRadius: "8px" }}>
              <h4 style={{ margin: "0 0 10px", color: "#fbbf24", display: "flex", alignItems: "center", gap: "8px", fontSize: "15px" }}>
                <FaLightbulb /> Suggested Areas for Improvement
              </h4>
              <ul style={{ margin: 0, paddingLeft: "20px", color: "#cbd5e1", fontSize: "14px", lineHeight: "1.6" }}>
                {interview.improvements.map((tip, idx) => (
                  <li key={idx} style={{ marginBottom: "4px" }}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Questions and Answers */}
        <h2 style={{ fontSize: "18px", color: "#f8fafc", marginBottom: "16px" }}>
          Questions & Candidate Responses ({interview.questions?.length || 0})
        </h2>

        {interview.questions && interview.questions.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {interview.questions.map((q, idx) => (
              <div
                key={idx}
                style={{
                  background: "#1e293b",
                  border: "1px solid #334155",
                  borderRadius: "10px",
                  padding: "20px"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", marginBottom: "10px" }}>
                  <h4 style={{ margin: 0, color: "#f8fafc", fontSize: "15px", fontWeight: "600" }}>
                    Q{idx + 1}. {q.question || q}
                  </h4>
                  {q.score !== undefined && (
                    <span style={{
                      fontSize: "12px",
                      fontWeight: "bold",
                      padding: "2px 8px",
                      borderRadius: "6px",
                      background: q.score >= 75 ? "rgba(34, 197, 94, 0.2)" : "rgba(245, 158, 11, 0.2)",
                      color: q.score >= 75 ? "#4ade80" : "#fbbf24"
                    }}>
                      {q.score}%
                    </span>
                  )}
                </div>

                {q.answer ? (
                  <div style={{ background: "#0f172a", borderRadius: "8px", padding: "12px 14px", border: "1px solid #1e293b", marginTop: "10px" }}>
                    <div style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase", marginBottom: "4px", letterSpacing: "0.5px" }}>Candidate Answer</div>
                    <p style={{ margin: 0, color: "#e2e8f0", fontSize: "14px", lineHeight: "1.5", whiteSpace: "pre-wrap" }}>{q.answer}</p>
                  </div>
                ) : (
                  <div style={{ color: "#64748b", fontSize: "13px", fontStyle: "italic", marginTop: "6px" }}>
                    No answer recorded for this question.
                  </div>
                )}

                {q.feedback && (
                  <div style={{ marginTop: "10px", fontSize: "13px", color: "#94a3b8", display: "flex", alignItems: "flex-start", gap: "6px" }}>
                    <FaExclamationTriangle style={{ color: "#f59e0b", flexShrink: 0, marginTop: "2px" }} />
                    <span>{q.feedback}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "30px", background: "#1e293b", borderRadius: "8px", color: "#64748b" }}>
            No question records stored for this interview.
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default InterviewDetails;