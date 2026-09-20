import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AdminAPI from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";
import { FaArrowLeft } from "react-icons/fa";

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
        if (!ignore) {
          console.error("Fetch Resume Error:", err.message);
          setError("Failed to load resume details");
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
          <p>Loading resume analysis...</p>
        </div>
      </AdminLayout>
    );
  }

  if (error || !resume) {
    return (
      <AdminLayout>
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <p style={{ color: "#ef4444", marginBottom: "16px" }}>{error || "Resume record not found."}</p>
          <button
            onClick={() => navigate("/admin/resumes")}
            style={{ padding: "8px 18px", borderRadius: "8px", background: "#334155", color: "#fff", border: "none", cursor: "pointer" }}
          >
            &larr; Back to Reports
          </button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <button
        onClick={() => navigate("/admin/resumes")}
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
        <FaArrowLeft /> Back to Resume Reports
      </button>

      <div className="resume-details">
        <h1>Resume Analysis Report</h1>

        <div className="resume-card">
          <h2>User Information</h2>
          <p><strong>Name:</strong> {resume.user?.name || "N/A"}</p>
          <p><strong>Email:</strong> {resume.user?.email || "N/A"}</p>
          <p><strong>Detected Role:</strong> {resume.detectedRole}</p>
          <p><strong>ATS Score:</strong> {resume.atsScore}%</p>
        </div>

        <div className="resume-card">
          <h2>Summary</h2>
          <p>{resume.summary}</p>
        </div>

        <div className="resume-card">
          <h2>Technical Skills</h2>
          <ul>
            {resume.technicalSkills?.map((skill, index) => (
              <li key={index}>{skill}</li>
            ))}
          </ul>
        </div>

        <div className="resume-card">
          <h2>Missing Skills</h2>
          <ul>
            {resume.missingSkills?.map((skill, index) => (
              <li key={index}>{skill}</li>
            ))}
          </ul>
        </div>

        <div className="resume-card">
          <h2>Strengths</h2>
          <ul>
            {resume.strengths?.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="resume-card">
          <h2>Weaknesses</h2>
          <ul>
            {resume.weaknesses?.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="resume-card full-width">
          <h2>Improvements</h2>
          <ul>
            {resume.improvements?.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="resume-card">
          <h2>Recommended Roles</h2>
          <ul>
            {resume.recommendedRoles?.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="resume-card full-width">
          <h2>Recommended Certifications</h2>
          <ul>
            {resume.recommendedCertifications?.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="resume-card">
          <h2>Recommended Projects</h2>
          <ul>
            {resume.recommendedProjects?.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </AdminLayout>
  );
}

export default ResumeDetails;