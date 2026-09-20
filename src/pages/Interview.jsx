import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useInterview } from "../context/useInterview";
import Navbar from "../components/Navbar";
import toast, { Toaster } from "react-hot-toast";

function Interview() {
  const [questionCount, setQuestionCount] = useState(5);
  const [loading, setLoading] = useState(false);

  const {
    role,
    setRole,
    difficulty,
    setDifficulty,
    setQuestions,
  } = useInterview();

  const navigate = useNavigate();

  const startInterview = async () => {
    if (!role || !role.trim()) {
      toast.error("Please select or enter an interview role.");
      return;
    }

    try {
      setLoading(true);

      const res = await API.post("/interview/start", {
        role: role.trim(),
        difficulty,
        questions: questionCount,
      });

      if (res.data.success && Array.isArray(res.data.questions) && res.data.questions.length > 0) {
        setQuestions(res.data.questions);
        toast.success("Questions generated! Starting session...");
        navigate("/interview-session");
      } else {
        toast.error("Unable to generate interview questions. Please try again.");
      }
    } catch (err) {
      console.error("Start Interview Error:", err.message);
      toast.error(
        err.response?.data?.message || "Failed to start interview. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <Toaster position="top-right" />
      <div className="interview-page">
        <div className="setup-card">
          <h1>AI Interview Setup</h1>
          <p>Configure your mock interview session before starting.</p>

          <label>Interview Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            disabled={loading}
          >
            <option value="MERN">MERN Stack Developer</option>
            <option value="React">React Frontend Developer</option>
            <option value="Node.js">Node.js Backend Developer</option>
            <option value="Full Stack Developer">Full Stack Developer</option>
            <option value="Python">Python Developer</option>
            <option value="Java">Java Software Engineer</option>
            <option value="SQL">Database / SQL Engineer</option>
            <option value="DSA">Data Structures & Algorithms</option>
            <option value="DevOps">DevOps / Cloud Engineer</option>
          </select>

          <label>Difficulty</label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            disabled={loading}
          >
            <option value="Easy">Easy (Fundamentals & Syntax)</option>
            <option value="Medium">Medium (Design, Practical & Trade-offs)</option>
            <option value="Hard">Hard (Deep Internals & Distributed Systems)</option>
          </select>

          <label>Number of Questions</label>
          <input
            type="number"
            min="3"
            max="15"
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            disabled={loading}
          />

          <button
            className="start-btn"
            onClick={startInterview}
            disabled={loading}
            style={{ opacity: loading ? 0.7 : 1, cursor: loading ? "not-allowed" : "pointer" }}
          >
            {loading ? "Generating Questions with AI..." : "Start AI Interview"}
          </button>
        </div>
      </div>
    </>
  );
}

export default Interview;