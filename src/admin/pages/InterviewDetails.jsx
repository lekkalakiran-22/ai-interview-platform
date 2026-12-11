import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AdminAPI, { getAdminErrorMessage } from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";
import {
  FaArrowLeft,
  FaCheckCircle,
  FaExclamationTriangle,
  FaLightbulb,
  FaUserTie,
  FaVideo,
  FaVideoSlash,
  FaShieldAlt,
  FaUserCheck,
  FaUserSlash,
  FaUsers,
} from "react-icons/fa";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import Skeleton from "../../components/ui/Skeleton";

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
        if (!ignore && !err?.isAuthRedirect) {
          setError(
            getAdminErrorMessage(err, "Failed to load interview details.")
          );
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
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <Skeleton width="160px" height="36px" borderRadius="var(--radius-md)" style={{ marginBottom: "24px" }} />
          <Card style={{ marginBottom: "24px" }}>
            <Skeleton width="40%" height="28px" style={{ marginBottom: "12px" }} />
            <Skeleton width="60%" height="16px" style={{ marginBottom: "24px" }} />
            <div style={{ display: "flex", gap: "16px" }}>
              <Skeleton width="100px" height="60px" borderRadius="var(--radius-md)" />
              <Skeleton width="100px" height="60px" borderRadius="var(--radius-md)" />
              <Skeleton width="100px" height="60px" borderRadius="var(--radius-md)" />
            </div>
          </Card>
          <Skeleton width="30%" height="24px" style={{ marginBottom: "16px" }} />
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <Card><Skeleton width="100%" height="100px" /></Card>
            <Card><Skeleton width="100%" height="100px" /></Card>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (error || !interview) {
    return (
      <AdminLayout>
        <div style={{ maxWidth: "600px", margin: "60px auto", textAlign: "center" }}>
          <Card>
            <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "rgba(239, 68, 68, 0.12)", color: "#f87171", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: "20px" }}>
              <FaExclamationTriangle />
            </div>
            <h3 style={{ color: "var(--text-primary)", marginBottom: "8px" }}>Interview Record Not Found</h3>
            <p style={{ color: "var(--text-muted)", marginBottom: "20px", fontSize: "14px" }}>
              {error || "The requested mock interview session could not be located in the database."}
            </p>
            <Button
              variant="secondary"
              size="md"
              onClick={() => navigate("/admin/interviews")}
              iconLeft={FaArrowLeft}
            >
              Back to Interviews
            </Button>
          </Card>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div style={{ maxWidth: "960px", margin: "0 auto" }}>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/admin/interviews")}
          iconLeft={FaArrowLeft}
          style={{ marginBottom: "20px" }}
        >
          Back to Interviews
        </Button>

        {/* Header Card */}
        <Card style={{ marginBottom: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "20px" }}>
            <div style={{ flex: 1, minWidth: "min(260px, 100%)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                <h1 style={{ margin: 0, fontSize: "24px", color: "var(--text-primary)", fontWeight: "700" }}>
                  {interview.role} Mock Interview
                </h1>
                <Badge variant="purple" size="sm">
                  {interview.difficulty || "Standard"}
                </Badge>
              </div>

              <p style={{ color: "var(--text-secondary)", margin: "0 0 6px 0", fontSize: "14px" }}>
                Candidate: <strong style={{ color: "var(--text-primary)" }}>{interview.user?.name || "Unknown"}</strong> ({interview.user?.email || "No email provided"})
              </p>

              <p style={{ color: "var(--text-muted)", margin: 0, fontSize: "13px" }}>
                Session Timestamp: {interview.createdAt ? new Date(interview.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "N/A"}
              </p>
            </div>

            {/* Score Badges */}
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <div
                style={{
                  background: "var(--bg-base)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: "var(--radius-lg)",
                  padding: "14px 20px",
                  textAlign: "center",
                  minWidth: "90px",
                }}
              >
                <div style={{ fontSize: "24px", fontWeight: "700", color: interview.overallScore >= 75 ? "#34d399" : interview.overallScore >= 50 ? "#fbbf24" : "#f87171" }}>
                  {interview.overallScore ?? 0}%
                </div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: "2px" }}>
                  Overall
                </div>
              </div>

              {interview.technicalScore !== undefined && (
                <div
                  style={{
                    background: "var(--bg-base)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "var(--radius-lg)",
                    padding: "14px 20px",
                    textAlign: "center",
                    minWidth: "90px",
                  }}
                >
                  <div style={{ fontSize: "24px", fontWeight: "700", color: "#60a5fa" }}>
                    {interview.technicalScore}%
                  </div>
                  <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: "2px" }}>
                    Technical
                  </div>
                </div>
              )}

              {interview.communicationScore !== undefined && (
                <div
                  style={{
                    background: "var(--bg-base)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "var(--radius-lg)",
                    padding: "14px 20px",
                    textAlign: "center",
                    minWidth: "90px",
                  }}
                >
                  <div style={{ fontSize: "24px", fontWeight: "700", color: "#c084fc" }}>
                    {interview.communicationScore}%
                  </div>
                  <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: "2px" }}>
                    Communication
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* AI Feedback */}
          {interview.feedback && (
            <div
              style={{
                marginTop: "24px",
                padding: "18px 20px",
                background: "rgba(99, 102, 241, 0.08)",
                border: "1px solid rgba(99, 102, 241, 0.2)",
                borderRadius: "var(--radius-md)",
              }}
            >
              <h4 style={{ margin: "0 0 8px", color: "#a5b4fc", display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: "600" }}>
                <FaCheckCircle style={{ color: "#818cf8" }} /> Executive AI Assessment Summary
              </h4>
              <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.6" }}>
                {interview.feedback}
              </p>
            </div>
          )}

          {/* Improvements */}
          {Array.isArray(interview.improvements) && interview.improvements.length > 0 && (
            <div
              style={{
                marginTop: "16px",
                padding: "18px 20px",
                background: "rgba(245, 158, 11, 0.08)",
                border: "1px solid rgba(245, 158, 11, 0.2)",
                borderRadius: "var(--radius-md)",
              }}
            >
              <h4 style={{ margin: "0 0 10px", color: "#fbbf24", display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: "600" }}>
                <FaLightbulb /> Suggested Development Areas
              </h4>
              <ul style={{ margin: 0, paddingLeft: "20px", color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.6" }}>
                {interview.improvements.map((tip, idx) => (
                  <li key={idx} style={{ marginBottom: "6px" }}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </Card>

        {/* Session Monitoring Telemetry Card */}
        <Card style={{ marginBottom: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "var(--radius-md)",
                  background: interview.monitoring?.cameraEnabled ? "rgba(16, 185, 129, 0.15)" : "rgba(255, 255, 255, 0.05)",
                  color: interview.monitoring?.cameraEnabled ? "#34d399" : "var(--text-muted)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "15px",
                }}
              >
                {interview.monitoring?.cameraEnabled ? <FaVideo /> : <FaVideoSlash />}
              </div>
              <h3 style={{ margin: 0, fontSize: "16px", color: "var(--text-primary)", fontWeight: "700" }}>
                Session Monitoring Telemetry
              </h3>
            </div>

            <Badge
              variant={interview.monitoring?.cameraEnabled ? "success" : "secondary"}
              size="sm"
              dot={Boolean(interview.monitoring?.cameraEnabled)}
            >
              {interview.monitoring?.cameraEnabled ? "Camera Monitored" : "Not Monitored"}
            </Badge>
          </div>

          {interview.monitoring?.cameraEnabled ? (
            <div>
              {/* Telemetry Metric KPI Cards */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px", marginBottom: "16px" }}>
                <div style={{ background: "var(--bg-base)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", padding: "12px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "36px", height: "36px", borderRadius: "var(--radius-md)", background: "rgba(16, 185, 129, 0.15)", color: "#34d399", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", flexShrink: 0 }}>
                    <FaUserCheck />
                  </div>
                  <div>
                    <div style={{ fontSize: "20px", fontWeight: "700", color: "var(--text-primary)" }}>
                      {interview.monitoring.facePresentPercentage ?? 100}%
                    </div>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Face Presence Ratio</div>
                  </div>
                </div>

                <div style={{ background: "var(--bg-base)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", padding: "12px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "36px", height: "36px", borderRadius: "var(--radius-md)", background: (interview.monitoring.faceMissingCount || 0) > 0 ? "rgba(245, 158, 11, 0.15)" : "rgba(255, 255, 255, 0.05)", color: (interview.monitoring.faceMissingCount || 0) > 0 ? "#fbbf24" : "var(--text-dim)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", flexShrink: 0 }}>
                    <FaUserSlash />
                  </div>
                  <div>
                    <div style={{ fontSize: "20px", fontWeight: "700", color: "var(--text-primary)" }}>
                      {interview.monitoring.faceMissingCount ?? 0}
                    </div>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Face Missing Events</div>
                  </div>
                </div>

                <div style={{ background: "var(--bg-base)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", padding: "12px 16px", display: "flex", alignItems: "center", gap: "12px" }}>
                  <div style={{ width: "36px", height: "36px", borderRadius: "var(--radius-md)", background: (interview.monitoring.multipleFaceCount || 0) > 0 ? "rgba(249, 115, 22, 0.15)" : "rgba(255, 255, 255, 0.05)", color: (interview.monitoring.multipleFaceCount || 0) > 0 ? "#fb923c" : "var(--text-dim)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", flexShrink: 0 }}>
                    <FaUsers />
                  </div>
                  <div>
                    <div style={{ fontSize: "20px", fontWeight: "700", color: "var(--text-primary)" }}>
                      {interview.monitoring.multipleFaceCount ?? 0}
                    </div>
                    <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Multiple Face Events</div>
                  </div>
                </div>
              </div>

              {/* Event Log */}
              {Array.isArray(interview.monitoring.events) && interview.monitoring.events.length > 0 && (
                <div style={{ background: "var(--bg-base)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", padding: "14px 16px" }}>
                  <div style={{ fontSize: "12px", fontWeight: "600", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "10px" }}>
                    Observation Audit Log ({interview.monitoring.events.length} Events)
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "180px", overflowY: "auto" }}>
                    {interview.monitoring.events.map((evt, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          flexWrap: "wrap",
                          gap: "8px",
                          padding: "6px 10px",
                          background: "rgba(255, 255, 255, 0.02)",
                          borderRadius: "var(--radius-sm)",
                          fontSize: "12px",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <span style={{ color: "var(--text-dim)", fontFamily: "monospace", fontSize: "11px" }}>
                            {evt.timestamp ? new Date(evt.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : `--:--:--`}
                          </span>
                          <span style={{ color: "var(--text-secondary)" }}>
                            {evt.note || evt.type}
                          </span>
                        </div>
                        <Badge
                          variant={
                            evt.type === "FACE_DETECTED"
                              ? "success"
                              : evt.type === "FACE_NOT_DETECTED"
                              ? "warning"
                              : evt.type === "MULTIPLE_FACES"
                              ? "danger"
                              : "secondary"
                          }
                          size="sm"
                        >
                          {evt.type === "FACE_DETECTED"
                            ? "Face Present"
                            : evt.type === "FACE_NOT_DETECTED"
                            ? "Face Missing"
                            : evt.type === "MULTIPLE_FACES"
                            ? "Multiple Faces"
                            : evt.type}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px 16px", background: "var(--bg-base)", borderRadius: "var(--radius-md)", color: "var(--text-muted)", fontSize: "13px" }}>
              <FaShieldAlt style={{ color: "var(--text-dim)", fontSize: "16px", flexShrink: 0 }} />
              <span>Camera monitoring was disabled or unavailable during this candidate session.</span>
            </div>
          )}
        </Card>

        {/* Questions and Answers */}
        <div style={{ marginBottom: "16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h2 style={{ fontSize: "18px", color: "var(--text-primary)", margin: 0, fontWeight: "700" }}>
            Candidate Transcript ({interview.questions?.length || 0} Questions)
          </h2>
          <Badge variant="secondary" size="sm">
            Full Audit Trail
          </Badge>
        </div>

        {interview.questions && interview.questions.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {interview.questions.map((q, idx) => (
              <Card key={idx}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", marginBottom: "12px" }}>
                  <h4 style={{ margin: 0, color: "var(--text-primary)", fontSize: "15px", fontWeight: "600", lineHeight: "1.5" }}>
                    <span style={{ color: "#a78bfa", marginRight: "6px" }}>Q{idx + 1}.</span> {q.question || q}
                  </h4>
                  {q.score !== undefined && (
                    <Badge
                      variant={q.score >= 75 ? "success" : q.score >= 50 ? "warning" : "danger"}
                      size="sm"
                    >
                      {q.score}%
                    </Badge>
                  )}
                </div>

                {q.answer ? (
                  <div
                    style={{
                      background: "var(--bg-base)",
                      borderRadius: "var(--radius-md)",
                      padding: "14px 16px",
                      border: "1px solid var(--border-subtle)",
                      marginTop: "12px",
                    }}
                  >
                    <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", marginBottom: "6px", letterSpacing: "0.05em", fontWeight: "600" }}>
                      Candidate Response
                    </div>
                    <p style={{ margin: 0, color: "var(--text-primary)", fontSize: "14px", lineHeight: "1.6", whiteSpace: "pre-wrap" }}>
                      {q.answer}
                    </p>
                  </div>
                ) : (
                  <div style={{ color: "var(--text-dim)", fontSize: "13px", fontStyle: "italic", marginTop: "8px" }}>
                    No answer recorded for this question.
                  </div>
                )}

                {q.feedback && (
                  <div
                    style={{
                      marginTop: "12px",
                      padding: "10px 14px",
                      background: "rgba(245, 158, 11, 0.06)",
                      border: "1px solid rgba(245, 158, 11, 0.15)",
                      borderRadius: "var(--radius-sm)",
                      fontSize: "13px",
                      color: "var(--text-secondary)",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "8px",
                      lineHeight: "1.5",
                    }}
                  >
                    <FaExclamationTriangle style={{ color: "#fbbf24", flexShrink: 0, marginTop: "2px" }} />
                    <span>{q.feedback}</span>
                  </div>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <Card style={{ textAlign: "center", padding: "40px 20px" }}>
            <FaUserTie style={{ fontSize: "32px", color: "var(--text-dim)", marginBottom: "12px" }} />
            <p style={{ color: "var(--text-muted)", margin: 0 }}>No transcript questions stored for this interview session.</p>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}

export default InterviewDetails;