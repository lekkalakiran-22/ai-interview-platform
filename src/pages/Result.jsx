import { useInterview } from "../context/useInterview";
import { Navigate, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import generateCertificate from "../utils/generateCertificate";
import Navbar from "../components/Navbar";
import ScoreGauge from "../components/ui/ScoreGauge";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import {
  FaTrophy,
  FaCode,
  FaComments,
  FaFilePdf,
  FaAward,
  FaArrowLeft,
  FaRedo,
  FaCheckCircle,
  FaArrowRight,
  FaBrain,
} from "react-icons/fa";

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
    pdf.text(
      `Candidate: ${user?.name || "Candidate"} | Role: ${role || "Software Developer"} | Date: ${new Date().toLocaleDateString()}`,
      20,
      30
    );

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

  const strengths = result.strengths || [];
  const weaknesses = result.weaknesses || result.improvements || [];

  return (
    <>
      <Navbar />

      <main className="result-container-modern animate-fade-in">
        {/* Hero Header Card */}
        <section className="result-hero-card">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
              <Badge variant="success" size="md">
                Evaluation Complete
              </Badge>
              <Badge variant="primary" size="md">
                {role || "Engineering Role"}
              </Badge>
            </div>

            <h1 style={{ fontSize: "30px", fontWeight: "800", color: "#f8fafc", marginBottom: "8px", letterSpacing: "-0.02em" }}>
              AI Performance Assessment
            </h1>
            <p style={{ color: "var(--text-muted)", fontSize: "15px", maxWidth: "560px", lineHeight: "1.5" }}>
              Comprehensive diagnostic evaluation generated for <strong>{user?.name || "Candidate"}</strong>.
              Review your technical accuracy, communication maturity, and targeted recommendations.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <ScoreGauge score={overall} size={150} strokeWidth={12} label="Overall Score" showGlow={true} />
          </div>
        </section>

        {/* 3-Score KPI Grid */}
        <section className="result-score-grid">
          <div className="result-score-card">
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "var(--radius-lg)",
                background: "rgba(245, 158, 11, 0.15)",
                color: "#fbbf24",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "22px",
                flexShrink: 0,
              }}
            >
              <FaTrophy />
            </div>
            <div>
              <div style={{ fontSize: "26px", fontWeight: "700", color: "var(--text-primary)" }}>
                {overall}%
              </div>
              <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)" }}>
                Composite Score
              </div>
              <div style={{ fontSize: "11px", color: "var(--text-dim)" }}>
                Aggregated interview ranking
              </div>
            </div>
          </div>

          <div className="result-score-card">
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "var(--radius-lg)",
                background: "rgba(59, 130, 246, 0.15)",
                color: "#60a5fa",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "22px",
                flexShrink: 0,
              }}
            >
              <FaCode />
            </div>
            <div>
              <div style={{ fontSize: "26px", fontWeight: "700", color: "var(--text-primary)" }}>
                {technical}%
              </div>
              <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)" }}>
                Technical Competency
              </div>
              <div style={{ fontSize: "11px", color: "var(--text-dim)" }}>
                Algorithms &amp; architecture
              </div>
            </div>
          </div>

          <div className="result-score-card">
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "var(--radius-lg)",
                background: "rgba(16, 185, 129, 0.15)",
                color: "#34d399",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "22px",
                flexShrink: 0,
              }}
            >
              <FaComments />
            </div>
            <div>
              <div style={{ fontSize: "26px", fontWeight: "700", color: "var(--text-primary)" }}>
                {communication}%
              </div>
              <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)" }}>
                Communication Clarity
              </div>
              <div style={{ fontSize: "11px", color: "var(--text-dim)" }}>
                Articulation &amp; structure
              </div>
            </div>
          </div>
        </section>

        {/* Strengths & Improvement Areas Grid */}
        <section className="result-insights-grid">
          <div className="insight-card-strengths">
            <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#34d399", display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
              <FaCheckCircle />
              <span>Key Demonstrated Strengths</span>
            </h3>
            {strengths.length === 0 ? (
              <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>Solid foundation observed across questions.</p>
            ) : (
              strengths.map((item, idx) => (
                <div className="insight-item" key={idx}>
                  <FaCheckCircle style={{ color: "#34d399", marginTop: "3px", flexShrink: 0, fontSize: "13px" }} />
                  <span>{item}</span>
                </div>
              ))
            )}
          </div>

          <div className="insight-card-weaknesses">
            <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#f87171", display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
              <FaArrowRight />
              <span>Targeted Improvement Areas</span>
            </h3>
            {weaknesses.length === 0 ? (
              <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>No critical deficits identified.</p>
            ) : (
              weaknesses.map((item, idx) => (
                <div className="insight-item" key={idx}>
                  <FaArrowRight style={{ color: "#f87171", marginTop: "3px", flexShrink: 0, fontSize: "12px" }} />
                  <span>{item}</span>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Comprehensive AI Feedback Panel */}
        <section className="result-feedback-panel">
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "var(--radius-md)",
                background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "15px",
              }}
            >
              <FaBrain />
            </div>
            <h2 style={{ fontSize: "17px", fontWeight: "700", color: "var(--text-primary)" }}>
              Comprehensive AI Evaluation &amp; Strategic Feedback
            </h2>
          </div>

          <p style={{ color: "var(--text-secondary)", fontSize: "15px", lineHeight: "1.7", margin: 0, whiteSpace: "pre-line" }}>
            {result.feedback || "Your evaluation has been recorded and synthesized into your skill profile."}
          </p>
        </section>

        {/* Bottom Action Controls */}
        <section className="result-actions-panel">
          <Button
            variant="primary"
            size="md"
            icon={FaRedo}
            onClick={() => navigate("/interview")}
          >
            Retake Interview
          </Button>

          <Button
            variant="secondary"
            size="md"
            icon={FaFilePdf}
            onClick={downloadReport}
          >
            Download PDF Report
          </Button>

          <Button
            variant="outline"
            size="md"
            icon={FaAward}
            onClick={() =>
              generateCertificate(
                user?.name || "Candidate",
                role,
                overall
              )
            }
          >
            Download Certificate
          </Button>

          <Button
            variant="ghost"
            size="md"
            icon={FaArrowLeft}
            onClick={() => navigate("/dashboard")}
          >
            Return to Dashboard
          </Button>
        </section>
      </main>
    </>
  );
}

export default Result;