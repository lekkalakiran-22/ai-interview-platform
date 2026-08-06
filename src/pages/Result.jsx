
import { useInterview } from "../context/InterviewContext";
import { Navigate, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import generateCertificate from "../utils/generateCertificate";
const user = JSON.parse(localStorage.getItem("user"));
function Result() {
  const { result, role } = useInterview();
  const navigate = useNavigate();
  const downloadReport = () => {
  const pdf = new jsPDF();

  pdf.setFontSize(20);
  pdf.text("AI Interview Report", 20, 20);

  pdf.setFontSize(14);
  pdf.text(`Overall Score: ${result.overallScore}/100`, 20, 40);
  pdf.text(`Technical Score: ${result.technicalScore}/100`, 20, 50);
  pdf.text(`Communication Score: ${result.communicationScore}/100`, 20, 60);

  pdf.text("Strengths:", 20, 80);
  result.strengths.forEach((item, index) => {
    pdf.text(`• ${item}`, 30, 90 + index * 10);
  });

  const weaknessStart =
    100 + result.strengths.length * 10;

  pdf.text("Areas to Improve:", 20, weaknessStart);

  result.weaknesses.forEach((item, index) => {
    pdf.text(`• ${item}`, 30, weaknessStart + 10 + index * 10);
  });

  const feedbackStart =
    weaknessStart + 20 + result.weaknesses.length * 10;

  pdf.text("Feedback:", 20, feedbackStart);

  const lines = pdf.splitTextToSize(result.feedback, 170);
  pdf.text(lines, 20, feedbackStart + 10);

  pdf.save("AI_Interview_Report.pdf");
};

  console.log("Result:", result);

  if (!result) {
    return <Navigate to="/dashboard" />;
  }

  return (
    <div className="result-page">
      <div className="result-card">
        <h1>Interview Result</h1>

        <h2>Overall Score: {result.overallScore}/100</h2>

        <h3>Technical: {result.technicalScore}/100</h3>

        <h3>Communication: {result.communicationScore}/100</h3>

        <h3>Strengths</h3>

        <ul>
          {result.strengths.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>Areas to Improve</h3>

        <ul>
          {result.weaknesses.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>AI Feedback</h3>

        <p>{result.feedback}</p>

        <button
          className="dashboard-btn"
          onClick={() => navigate("/dashboard")}
        >
          Back to Dashboard
        </button>
        <button
  className="download-btn"
  onClick={downloadReport}
>
  Download PDF Report
</button>
<button
  className="certificate-btn"
  onClick={() =>
    generateCertificate(
      user?.name || "Candidate",
      role,
      result.overallScore
    )
  }
>
 🏆 Download Certificate
</button>
      </div>
    </div>
  );
}

export default Result;