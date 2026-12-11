import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AdminAPI, { getAdminErrorMessage } from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";
import {
  FaArrowLeft,
  FaCheckCircle,
  FaTimesCircle,
  FaExclamationTriangle,
  FaLightbulb,
  FaAward,
  FaBriefcase,
  FaGraduationCap,
  FaLaptopCode,
} from "react-icons/fa";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Skeleton from "../../components/ui/Skeleton";

function ResumeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    AdminAPI.get(`/admin/resumes/${id}`)
      .then((res) => {
        if (!ignore) {
          setResume(res.data.resume);
        }
      })
      .catch((err) => {
        if (!ignore && !err?.isAuthRedirect) {
          setError(getAdminErrorMessage(err, "Failed to load resume details"));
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
        <div style={{ maxWidth: "960px", margin: "0 auto" }}>
          <Skeleton width="180px" height="36px" borderRadius="var(--radius-md)" style={{ marginBottom: "20px" }} />
          <Card style={{ marginBottom: "24px" }}>
            <Skeleton width="40%" height="28px" style={{ marginBottom: "12px" }} />
            <Skeleton width="60%" height="16px" style={{ marginBottom: "16px" }} />
            <Skeleton width="100%" height="60px" />
          </Card>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: "20px" }}>
            <Card><Skeleton width="100%" height="140px" /></Card>
            <Card><Skeleton width="100%" height="140px" /></Card>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (error || !resume) {
    return (
      <AdminLayout>
        <div style={{ maxWidth: "600px", margin: "60px auto", textAlign: "center" }}>
          <Card>
            <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "rgba(239, 68, 68, 0.12)", color: "#f87171", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: "20px" }}>
              <FaExclamationTriangle />
            </div>
            <h3 style={{ color: "var(--text-primary)", marginBottom: "8px" }}>Resume Report Not Found</h3>
            <p style={{ color: "var(--text-muted)", marginBottom: "20px", fontSize: "14px" }}>
              {error || "The requested resume analysis report could not be found."}
            </p>
            <Button
              variant="secondary"
              size="md"
              onClick={() => navigate("/admin/resumes")}
              iconLeft={FaArrowLeft}
            >
              Back to Reports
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
          onClick={() => navigate("/admin/resumes")}
          iconLeft={FaArrowLeft}
          style={{ marginBottom: "20px" }}
        >
          Back to Resume Reports
        </Button>

        {/* Hero Card */}
        <Card style={{ marginBottom: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "20px" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                <h1 style={{ margin: 0, fontSize: "24px", color: "var(--text-primary)", fontWeight: "700" }}>
                  {resume.detectedRole || "Candidate"} Resume Analysis
                </h1>
                <Badge variant="purple" size="sm">
                  {resume.detectedRole || "General"}
                </Badge>
              </div>

              <p style={{ color: "var(--text-secondary)", margin: "0 0 6px 0", fontSize: "14px" }}>
                Candidate: <strong style={{ color: "var(--text-primary)" }}>{resume.user?.name || "Unknown"}</strong> ({resume.user?.email || "No email provided"})
              </p>

              <p style={{ color: "var(--text-muted)", margin: 0, fontSize: "13px" }}>
                Analyzed on {resume.createdAt ? new Date(resume.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "N/A"}
              </p>
            </div>

            <div
              style={{
                background: "var(--bg-base)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-lg)",
                padding: "16px 24px",
                textAlign: "center",
                minWidth: "120px",
              }}
            >
              <div
                style={{
                  fontSize: "32px",
                  fontWeight: "700",
                  color: resume.atsScore >= 75 ? "#34d399" : resume.atsScore >= 50 ? "#fbbf24" : "#f87171",
                  letterSpacing: "-0.02em",
                }}
              >
                {resume.atsScore ?? 0}%
              </div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: "2px", fontWeight: "600" }}>
                ATS Match Rate
              </div>
            </div>
          </div>

          {resume.summary && (
            <div
              style={{
                marginTop: "20px",
                padding: "16px 18px",
                background: "rgba(139, 92, 246, 0.06)",
                border: "1px solid rgba(139, 92, 246, 0.18)",
                borderRadius: "var(--radius-md)",
              }}
            >
              <h4 style={{ margin: "0 0 6px", color: "#c4b5fd", fontSize: "14px", fontWeight: "600" }}>
                Executive Resume Summary
              </h4>
              <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.6" }}>
                {resume.summary}
              </p>
            </div>
          )}
        </Card>

        {/* Skills Section */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: "20px", marginBottom: "24px" }}>
          <Card>
            <h3 style={{ margin: "0 0 14px", color: "#34d399", fontSize: "16px", display: "flex", alignItems: "center", gap: "8px", fontWeight: "600" }}>
              <FaCheckCircle /> Detected Technical Skills ({resume.technicalSkills?.length || 0})
            </h3>
            {resume.technicalSkills && resume.technicalSkills.length > 0 ? (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {resume.technicalSkills.map((skill, index) => (
                  <Badge key={index} variant="success" size="sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            ) : (
              <p style={{ color: "var(--text-dim)", fontSize: "13px", margin: 0 }}>No technical skills detected.</p>
            )}
          </Card>

          <Card>
            <h3 style={{ margin: "0 0 14px", color: "#fbbf24", fontSize: "16px", display: "flex", alignItems: "center", gap: "8px", fontWeight: "600" }}>
              <FaExclamationTriangle /> Target Role Gap Skills ({resume.missingSkills?.length || 0})
            </h3>
            {resume.missingSkills && resume.missingSkills.length > 0 ? (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {resume.missingSkills.map((skill, index) => (
                  <Badge key={index} variant="warning" size="sm">
                    {skill}
                  </Badge>
                ))}
              </div>
            ) : (
              <p style={{ color: "var(--text-dim)", fontSize: "13px", margin: 0 }}>No missing skills identified.</p>
            )}
          </Card>
        </div>

        {/* Strengths & Weaknesses */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: "20px", marginBottom: "24px" }}>
          <Card>
            <h3 style={{ margin: "0 0 14px", color: "#60a5fa", fontSize: "16px", display: "flex", alignItems: "center", gap: "8px", fontWeight: "600" }}>
              <FaAward /> Profile Strengths
            </h3>
            {resume.strengths && resume.strengths.length > 0 ? (
              <ul style={{ margin: 0, paddingLeft: "20px", color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.6" }}>
                {resume.strengths.map((item, index) => (
                  <li key={index} style={{ marginBottom: "8px" }}>{item}</li>
                ))}
              </ul>
            ) : (
              <p style={{ color: "var(--text-dim)", fontSize: "13px", margin: 0 }}>No strengths recorded.</p>
            )}
          </Card>

          <Card>
            <h3 style={{ margin: "0 0 14px", color: "#f87171", fontSize: "16px", display: "flex", alignItems: "center", gap: "8px", fontWeight: "600" }}>
              <FaTimesCircle /> Areas for Development
            </h3>
            {resume.weaknesses && resume.weaknesses.length > 0 ? (
              <ul style={{ margin: 0, paddingLeft: "20px", color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.6" }}>
                {resume.weaknesses.map((item, index) => (
                  <li key={index} style={{ marginBottom: "8px" }}>{item}</li>
                ))}
              </ul>
            ) : (
              <p style={{ color: "var(--text-dim)", fontSize: "13px", margin: 0 }}>No weaknesses recorded.</p>
            )}
          </Card>
        </div>

        {/* Improvements */}
        {resume.improvements && resume.improvements.length > 0 && (
          <Card style={{ marginBottom: "24px" }}>
            <h3 style={{ margin: "0 0 14px", color: "#fbbf24", fontSize: "16px", display: "flex", alignItems: "center", gap: "8px", fontWeight: "600" }}>
              <FaLightbulb /> Resume Optimization Recommendations
            </h3>
            <ul style={{ margin: 0, paddingLeft: "20px", color: "var(--text-secondary)", fontSize: "14px", lineHeight: "1.6" }}>
              {resume.improvements.map((item, index) => (
                <li key={index} style={{ marginBottom: "8px" }}>{item}</li>
              ))}
            </ul>
          </Card>
        )}

        {/* Career Recommendations Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: "20px" }}>
          {resume.recommendedRoles && resume.recommendedRoles.length > 0 && (
            <Card>
              <h3 style={{ margin: "0 0 14px", color: "#c084fc", fontSize: "15px", display: "flex", alignItems: "center", gap: "8px", fontWeight: "600" }}>
                <FaBriefcase /> Target Career Roles
              </h3>
              <ul style={{ margin: 0, paddingLeft: "20px", color: "var(--text-secondary)", fontSize: "13px", lineHeight: "1.6" }}>
                {resume.recommendedRoles.map((item, index) => (
                  <li key={index} style={{ marginBottom: "6px" }}>{item}</li>
                ))}
              </ul>
            </Card>
          )}

          {resume.recommendedCertifications && resume.recommendedCertifications.length > 0 && (
            <Card>
              <h3 style={{ margin: "0 0 14px", color: "#60a5fa", fontSize: "15px", display: "flex", alignItems: "center", gap: "8px", fontWeight: "600" }}>
                <FaGraduationCap /> Value-Add Certifications
              </h3>
              <ul style={{ margin: 0, paddingLeft: "20px", color: "var(--text-secondary)", fontSize: "13px", lineHeight: "1.6" }}>
                {resume.recommendedCertifications.map((item, index) => (
                  <li key={index} style={{ marginBottom: "6px" }}>{item}</li>
                ))}
              </ul>
            </Card>
          )}

          {resume.recommendedProjects && resume.recommendedProjects.length > 0 && (
            <Card>
              <h3 style={{ margin: "0 0 14px", color: "#34d399", fontSize: "15px", display: "flex", alignItems: "center", gap: "8px", fontWeight: "600" }}>
                <FaLaptopCode /> Recommended Portfolio Projects
              </h3>
              <ul style={{ margin: 0, paddingLeft: "20px", color: "var(--text-secondary)", fontSize: "13px", lineHeight: "1.6" }}>
                {resume.recommendedProjects.map((item, index) => (
                  <li key={index} style={{ marginBottom: "6px" }}>{item}</li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

export default ResumeDetails;