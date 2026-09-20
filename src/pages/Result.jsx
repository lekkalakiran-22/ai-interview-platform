import { useInterview } from "../context/useInterview";
import { Navigate, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import generateCertificate from "../utils/generateCertificate";
import Navbar from "../components/Navbar";
import { FaTrophy, FaCode, FaComments, FaFilePdf, FaAward, FaArrowLeft } from "react-icons/fa";

function Result() {
  const { result, role } = useInterview();
  const navigate = useNavigate();

  let user = null;
  try {
    const raw = localStorage.getItem("user");
    if (raw) user = JSON.parse(raw);
  } catch {
    user = null;
  }

  const downloadReport = () => {
    if (!result) return;
    const pdf = new jsPDF();

    // Header banner
    pdf.setFillColor(30, 41, 59);
    pdf.rect(0, 0, 210, 35, "F");

    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(22);
    pdf.text("AI Interview Performance Report", 20, 22);

    pdf.setFontSize(11);
    pdf.setTextColor(148, 163, 184);
    pdf.text(`Candidate: ${user?.name || "Candidate"} | Role: ${role || "Software Developer"} | Date: ${new Date().toLocaleDateString()}`, 20, 30);

    // Scores Summary Box
    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(14);
    pdf.setFont(undefined, "bold");
    pdf.text("Score Breakdown", 20, 48);

    pdf.setFontSize(12);
    pdf.setFont(undefined, "normal");
    pdf.text(`• Overall Score: ${result.overallScore}/100`, 25, 58);
    pdf.text(`• Technical Score: ${result.technicalScore || result.overallScore}/100`, 25, 66);
    pdf.text(`• Communication Score: ${result.communicationScore || result.overallScore}/100`, 25, 74);

    // Strengths
    pdf.setFont(undefined, "bold");
    pdf.setFontSize(14);
    pdf.text("Key Strengths", 20, 88);

    pdf.setFont(undefined, "normal");
    pdf.setFontSize(11);
    const strengths = result.strengths || [];
    strengths.forEach((item, index) => {
      pdf.text(`✔  ${item}`, 25, 96 + index * 8);
    });

    const weaknessStart = 104 + strengths.length * 8;

    // Areas to improve
    pdf.setFont(undefined, "bold");
    pdf.setFontSize(14);
    pdf.text("Areas for Improvement", 20, weaknessStart);

    pdf.setFont(undefined, "normal");
    pdf.setFontSize(11);
    const weaknesses = result.weaknesses || result.improvements || [];
    weaknesses.forEach((item, index) => {
      pdf.text(`➜  ${item}`, 25, weaknessStart + 8 + index * 8);
    });

    const feedbackStart = weaknessStart + 16 + weaknesses.length * 8;

    // Detailed Feedback
    pdf.setFont(undefined, "bold");
    pdf.setFontSize(14);
    pdf.text("Comprehensive AI Feedback", 20, feedbackStart);

    pdf.setFont(undefined, "normal");
    pdf.setFontSize(10);
    const lines = pdf.splitTextToSize(result.feedback || "Detailed evaluation completed.", 170);
    pdf.text(lines, 20, feedbackStart + 8);

    pdf.save(`AI_Interview_Report_${(role || "Candidate").replace(/\s+/g, "_")}.pdf`);
  };

  if (!result) {
    return <Navigate to="/dashboard" replace />;
  }

  const overall = Number(result.overallScore) || 0;
  const technical = Number(result.technicalScore) || overall;
  const communication = Number(result.communicationScore) || overall;

  return (
    <>
      <Navbar />
      <div className="result-page">
        <div className="result-card">
          <div style={{ textAlign: "center", marginBottom: "30px" }}>
            <span style={{ display: "inline-block", background: "rgba(59, 130, 246, 0.15)", color: "#60a5fa", padding: "6px 16px", borderRadius: "20px", fontSize: "14px", fontWeight: "600", marginBottom: "10px" }}>
              Interview Complete
            </span>
            <h1 style={{ fontSize: "32px", color: "#f8fafc", margin: "0 0 10px 0" }}>
              Evaluation Report
            </h1>
            <p style={{ color: "#94a3b8", fontSize: "15px" }}>
              Performance review for <strong style={{ color: "#38bdf8" }}>{role}</strong> interview
            </p>
          </div>

          {/* Scores Row */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px", marginBottom: "30px" }}>
            <div style={{ background: "#0f172a", border: "1px solid #334155", borderRadius: "12px", padding: "20px", textAlign: "center" }}>
              <div style={{ color: "#f59e0b", fontSize: "24px", marginBottom: "8px" }}><FaTrophy /></div>
              <h2 style={{ fontSize: "28px", color: "#f8fafc", margin: "0 0 4px 0" }}>{overall}%</h2>
              <span style={{ fontSize: "13px", color: "#94a3b8" }}>Overall Score</span>
            </div>

            <div style={{ background: "#0f172a", border: "1px solid #334155", borderRadius: "12px", padding: "20px", textAlign: "center" }}>
              <div style={{ color: "#3b82f6", fontSize: "24px", marginBottom: "8px" }}><FaCode /></div>
              <h2 style={{ fontSize: "28px", color: "#f8fafc", margin: "0 0 4px 0" }}>{technical}%</h2>
              <span style={{ fontSize: "13px", color: "#94a3b8" }}>Technical Score</span>
            </div>

            <div style={{ background: "#0f172a", border: "1px solid #334155", borderRadius: "12px", padding: "20px", textAlign: "center" }}>
              <div style={{ color: "#10b981", fontSize: "24px", marginBottom: "8px" }}><FaComments /></div>
              <h2 style={{ fontSize: "28px", color: "#f8fafc", margin: "0 0 4px 0" }}>{communication}%</h2>
              <span style={{ fontSize: "13px", color: "#94a3b8" }}>Communication</span>
            </div>
          </div>

          {/* Strengths & Weaknesses */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px", marginBottom: "25px" }}>
            <div style={{ background: "rgba(16, 185, 129, 0.08)", border: "1px solid rgba(16, 185, 129, 0.2)", borderRadius: "10px", padding: "20px" }}>
              <h3 style={{ color: "#34d399", fontSize: "18px", marginTop: 0, marginBottom: "12px" }}>
                ✔ Key Strengths
              </h3>
              <ul style={{ paddingLeft: "20px", margin: 0, color: "#e2e8f0", lineHeight: "1.7" }}>
                {(result.strengths || []).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>

            <div style={{ background: "rgba(239, 68, 68, 0.08)", border: "1px solid rgba(239, 68, 68, 0.2)", borderRadius: "10px", padding: "20px" }}>
              <h3 style={{ color: "#f87171", fontSize: "18px", marginTop: 0, marginBottom: "12px" }}>
                ➜ Areas to Improve
              </h3>
              <ul style={{ paddingLeft: "20px", margin: 0, color: "#e2e8f0", lineHeight: "1.7" }}>
                {(result.weaknesses || result.improvements || []).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* AI Feedback */}
          <div style={{ background: "#0f172a", border: "1px solid #334155", borderRadius: "10px", padding: "20px", marginBottom: "30px" }}>
            <h3 style={{ color: "#60a5fa", fontSize: "18px", marginTop: 0, marginBottom: "10px" }}>
              🤖 AI Feedback & Recommendations
            </h3>
            <p style={{ color: "#cbd5e1", lineHeight: "1.7", margin: 0, fontSize: "15px" }}>
              {result.feedback}
            </p>
          </div>

          {/* Actions */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center" }}>
            <button
              className="dashboard-btn"
              onClick={() => navigate("/dashboard")}
              style={{ display: "flex", alignItems: "center", gap: "8px" }}
            >
              <FaArrowLeft /> Back to Dashboard
            </button>
            <button
              className="download-btn"
              onClick={downloadReport}
              style={{ display: "flex", alignItems: "center", gap: "8px" }}
            >
              <FaFilePdf /> Download PDF Report
            </button>
            <button
              className="certificate-btn"
              onClick={() =>
                generateCertificate(
                  user?.name || "Candidate",
                  role,
                  overall
                )
              }
              style={{ display: "flex", alignItems: "center", gap: "8px" }}
            >
              <FaAward /> Download Certificate
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default Result;