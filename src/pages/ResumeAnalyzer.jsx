import { useState, useRef } from "react";
import API, { getApiErrorMessage } from "../api/axios";
import Navbar from "../components/Navbar";
import toast, { Toaster } from "react-hot-toast";
import ScoreGauge from "../components/ui/ScoreGauge";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import {
  FaCloudUploadAlt,
  FaFileAlt,
  FaTrash,
  FaCheckCircle,
  FaExclamationTriangle,
  FaLightbulb,
  FaBriefcase,
  FaMedal,
  FaRocket,
  FaArrowRight,
} from "react-icons/fa";

function ResumeAnalyzer() {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const fileInputRef = useRef();

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setResume(e.target.files[0]);
      setAnalysis(null);
    }
  };

  const handleAnalyze = async () => {
    if (loading) return;

    if (!resume) {
      toast.error("Please select a resume file (PDF, DOC, or DOCX).");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("resume", resume);

      const res = await API.post("/resume/analyze", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        skipWakeupNotice: true,
      });

      setAnalysis(res.data.analysis);
      toast.success("Resume analyzed successfully!");
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Resume analysis failed. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const clearFile = () => {
    setResume(null);
    setAnalysis(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <>
      <Navbar />
      <Toaster position="top-right" />

      <main className="resume-container-modern animate-fade-in">
        {/* Page Hero Header */}
        <div style={{ textAlign: "center", maxWidth: "680px", margin: "0 auto 36px" }}>
          <h1 style={{ fontSize: "32px", fontWeight: "800", color: "#f8fafc", marginBottom: "8px", letterSpacing: "-0.02em" }}>
            AI Resume Analyzer &amp; ATS Diagnostics
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "15px", lineHeight: "1.6" }}>
            Upload your resume to calculate your Applicant Tracking System (ATS) compatibility score, detect candidate competency, identify skill gaps, and receive targeted career recommendations.
          </p>
        </div>

        {/* Upload Dropzone Card */}
        <div className="dash-card" style={{ marginBottom: "32px" }}>
          <input
            type="file"
            ref={fileInputRef}
            accept=".pdf,.doc,.docx"
            style={{ display: "none" }}
            onChange={handleFileChange}
          />

          {!resume ? (
            <div
              className="resume-dropzone"
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && fileInputRef.current?.click()}
            >
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "var(--radius-xl)",
                  background: "rgba(99, 102, 241, 0.15)",
                  color: "var(--primary)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "24px",
                  marginBottom: "16px",
                }}
              >
                <FaCloudUploadAlt />
              </div>

              <h2 style={{ fontSize: "17px", fontWeight: "600", color: "var(--text-primary)", marginBottom: "6px" }}>
                Click to browse or drop your resume here
              </h2>
              <p style={{ fontSize: "13px", color: "var(--text-dim)" }}>
                Supported formats: PDF, DOC, DOCX (Maximum file size: 10MB)
              </p>
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "#0b1120",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-lg)",
                padding: "18px 20px",
                marginBottom: "20px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                <div
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "var(--radius-md)",
                    background: "rgba(99, 102, 241, 0.15)",
                    color: "var(--primary)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "20px",
                  }}
                >
                  <FaFileAlt />
                </div>
                <div>
                  <div style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-primary)" }}>
                    {resume.name}
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--text-dim)" }}>
                    {(resume.size / 1024).toFixed(1)} KB • Ready for AI parsing
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <button
                  type="button"
                  onClick={clearFile}
                  disabled={loading}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--text-dim)",
                    cursor: "pointer",
                    padding: "8px",
                    borderRadius: "var(--radius-sm)",
                    fontSize: "14px",
                  }}
                  title="Remove file"
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "center" }}>
            <Button
              variant="primary"
              size="lg"
              loading={loading}
              disabled={!resume || loading}
              onClick={handleAnalyze}
              iconRight={FaArrowRight}
            >
              {loading ? "Analyzing Resume with AI..." : "Run ATS & Skill Diagnostics"}
            </Button>
          </div>
        </div>

        {/* Analysis Results Display */}
        {analysis && (
          <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            {/* ATS Score & Detected Role Hero Card */}
            <div className="result-hero-card">
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                  <Badge variant="success" size="md">
                    Diagnostics Generated
                  </Badge>
                  {analysis.detectedRole && (
                    <Badge variant="primary" size="md">
                      {analysis.detectedRole}
                    </Badge>
                  )}
                </div>

                <h2 style={{ fontSize: "24px", fontWeight: "700", color: "#f8fafc", marginBottom: "8px" }}>
                  Resume Evaluation Synthesis
                </h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.6", maxWidth: "560px" }}>
                  {analysis.summary}
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <ScoreGauge
                  score={Number(analysis.atsScore) || 0}
                  size={140}
                  strokeWidth={11}
                  label="ATS Score"
                  showGlow={true}
                />
              </div>
            </div>

            {/* Skills Comparison Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              {/* Detected Technical Skills */}
              <div className="dash-card">
                <div className="dash-card-header" style={{ marginBottom: "14px" }}>
                  <div>
                    <h3 style={{ fontSize: "16px", fontWeight: "700", color: "var(--text-primary)" }}>
                      Identified Technical Skills
                    </h3>
                    <p style={{ fontSize: "12px", color: "var(--text-dim)" }}>
                      Validated competencies parsed from your background
                    </p>
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {analysis.technicalSkills?.map((skill, idx) => (
                    <span className="skill-chip skill-chip-primary" key={idx}>
                      <FaCheckCircle style={{ fontSize: "10px" }} />
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Missing Skills */}
              <div className="dash-card">
                <div className="dash-card-header" style={{ marginBottom: "14px" }}>
                  <div>
                    <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#fbbf24" }}>
                      Missing / Recommended Keywords
                    </h3>
                    <p style={{ fontSize: "12px", color: "var(--text-dim)" }}>
                      Skills commonly required for {analysis.detectedRole || "this role"}
                    </p>
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {analysis.missingSkills?.map((skill, idx) => (
                    <span className="skill-chip skill-chip-warning" key={idx}>
                      <FaExclamationTriangle style={{ fontSize: "10px" }} />
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Strengths & Weaknesses Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              {/* Strengths */}
              <div className="insight-card-strengths">
                <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#34d399", display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
                  <FaCheckCircle />
                  <span>Resume Strengths</span>
                </h3>
                {analysis.strengths?.map((item, idx) => (
                  <div className="insight-item" key={idx}>
                    <FaCheckCircle style={{ color: "#34d399", marginTop: "4px", flexShrink: 0, fontSize: "12px" }} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              {/* Weaknesses */}
              <div className="insight-card-weaknesses">
                <h3 style={{ fontSize: "15px", fontWeight: "700", color: "#f87171", display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
                  <FaExclamationTriangle />
                  <span>Areas Needing Attention</span>
                </h3>
                {analysis.weaknesses?.map((item, idx) => (
                  <div className="insight-item" key={idx}>
                    <FaArrowRight style={{ color: "#f87171", marginTop: "4px", flexShrink: 0, fontSize: "11px" }} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actionable Improvements Callout */}
            {analysis.improvements?.length > 0 && (
              <div className="dash-card">
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
                  <FaLightbulb style={{ color: "#facc15", fontSize: "18px" }} />
                  <h3 style={{ fontSize: "16px", fontWeight: "700", color: "var(--text-primary)", margin: 0 }}>
                    Actionable Improvements to Maximize Callback Rates
                  </h3>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {analysis.improvements.map((item, idx) => (
                    <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: "10px", fontSize: "14px", color: "var(--text-secondary)", lineHeight: "1.5" }}>
                      <span style={{ color: "#a5b4fc", fontWeight: "700" }}>{idx + 1}.</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Career Guidance: Roles, Certifications, Projects */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
              {/* Roles */}
              <div className="dash-card">
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px", color: "#60a5fa" }}>
                  <FaBriefcase />
                  <h4 style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-primary)", margin: 0 }}>
                    Target Roles
                  </h4>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {analysis.recommendedRoles?.map((r, idx) => (
                    <Badge variant="primary" size="sm" key={idx}>
                      {r}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Certifications */}
              <div className="dash-card">
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px", color: "#fbbf24" }}>
                  <FaMedal />
                  <h4 style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-primary)", margin: 0 }}>
                    Certifications
                  </h4>
                </div>
                <ul style={{ paddingLeft: "18px", margin: 0, fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6" }}>
                  {analysis.recommendedCertifications?.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </div>

              {/* Projects */}
              <div className="dash-card">
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px", color: "#a78bfa" }}>
                  <FaRocket />
                  <h4 style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-primary)", margin: 0 }}>
                    Portfolio Projects
                  </h4>
                </div>
                <ul style={{ paddingLeft: "18px", margin: 0, fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6" }}>
                  {analysis.recommendedProjects?.map((p, idx) => (
                    <li key={idx}>{p}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

export default ResumeAnalyzer;