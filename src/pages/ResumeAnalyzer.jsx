import { useState } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import "../App.css";

function ResumeAnalyzer() {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  const handleFileChange = (e) => {
    setResume(e.target.files[0]);
    setAnalysis(null);
  };

  const handleAnalyze = async () => {
    if (!resume) {
      alert("Please select a resume.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("resume", resume);

      const res = await API.post(
        "/resume/analyze",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setAnalysis(res.data.analysis);

      alert("Resume analyzed successfully.");
    } catch (err) {
      console.error(err);

      alert(
        err.response?.data?.message ||
          "Analysis failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="resume-page">

        <div className="resume-card">

          <h1>📄 AI Resume Analyzer</h1>

          <p>
            Upload your resume and receive an AI-powered
            ATS score, resume review, technical analysis
            and career recommendations.
          </p>

          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleFileChange}
          />

          {resume && (
            <h4>
              Selected File : {resume.name}
            </h4>
          )}

          <button onClick={handleAnalyze}>
            {loading
              ? "Analyzing..."
              : "Analyze Resume"}
          </button>

        </div>

        {analysis && (

          <div className="resume-report">

            <h1>📄 AI Resume Analysis Report</h1>

            <div className="report-header">

              <div>

                <h3>ATS Score</h3>

                <h1 className="scores">
                  {analysis.atsScore}%
                </h1>
              </div>

              <div>

                <h3>Detected Role</h3>

                <h2>
                  {analysis.detectedRole}
                </h2>

              </div>

            </div>

            <div className="report-section">

              <h2>📝 Summary</h2>

              <p>{analysis.summary}</p>

            </div>

            <div className="report-section">

              <h2>💻 Technical Skills</h2>

              <div className="skill-container">

                {analysis.technicalSkills?.map(
                  (item, index) => (

                    <span
                      className="skill-badge"
                      key={index}
                    >
                      {item}
                    </span>

                  )
                )}

              </div>

            </div>

            <div className="report-section">

              <h2>❌ Missing Skills</h2>

              <div className="skill-container">

                {analysis.missingSkills?.map(
                  (item, index) => (

                    <span
                      className="missing-badge"
                      key={index}
                    >
                      {item}
                    </span>

                  )
                )}

              </div>

            </div>

            <div className="report-section">

              <h2>✅ Strengths</h2>

              <ul>

                {analysis.strengths?.map(
                  (item, index) => (

                    <li key={index}>
                      {item}
                    </li>

                  )
                )}

              </ul>

            </div>

            <div className="report-section">

              <h2>⚠ Weaknesses</h2>

              <ul>

                {analysis.weaknesses?.map(
                  (item, index) => (

                    <li key={index}>
                      {item}
                    </li>

                  )
                )}

              </ul>

            </div>

            <div className="report-section">

              <h2>💡 Improvements</h2>

              <ul>

                {analysis.improvements?.map(
                  (item, index) => (

                    <li key={index}>
                      {item}
                    </li>

                  )
                )}

              </ul>

            </div>

            <div className="report-section">

              <h2>💼 Recommended Roles</h2>

              <div className="skill-container">

                {analysis.recommendedRoles?.map(
                  (item, index) => (

                    <span
                      className="role-badge"
                      key={index}
                    >
                      {item}
                    </span>

                  )
                )}

              </div>

            </div>

            <div className="report-section">

              <h2>📚 Recommended Certifications</h2>

              <ul>

                {analysis.recommendedCertifications?.map(
                  (item, index) => (

                    <li key={index}>
                      {item}
                    </li>

                  )
                )}

              </ul>

            </div>

            <div className="report-section">

              <h2>🚀 Recommended Projects</h2>

              <ul>

                {analysis.recommendedProjects?.map(
                  (item, index) => (

                    <li key={index}>
                      {item}
                    </li>

                  )
                )}

              </ul>

            </div>

          </div>

        )}

      </div>
    </>
  );
}

export default ResumeAnalyzer;