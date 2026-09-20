import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useInterview } from "../context/useInterview";
import API from "../api/axios";
import toast, { Toaster } from "react-hot-toast";
import Navbar from "../components/Navbar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import {
  FaArrowLeft,
  FaArrowRight,
  FaCheck,
  FaTerminal,
  FaBrain,
  FaLightbulb,
} from "react-icons/fa";

function InterviewSession() {
  const {
    questions,
    setAnswers,
    setResult,
    role,
    difficulty,
  } = useInterview();

  const navigate = useNavigate();

  const [current, setCurrent] = useState(0);
  const [localAnswers, setLocalAnswers] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!questions || questions.length === 0) {
    return (
      <>
        <Navbar />
        <div className="session-page-wrapper">
          <div className="session-cockpit">
            <div className="session-main-card" style={{ textAlign: "center", padding: "60px 24px" }}>
              <EmptyState
                icon={FaTerminal}
                title="No Active Interview Found"
                description="Please configure and launch an interview session first."
                actionText="Configure Interview"
                onAction={() => navigate("/interview")}
              />
            </div>
          </div>
        </div>
      </>
    );
  }

  const handleAnswer = (e) => {
    const temp = [...localAnswers];
    temp[current] = {
      question: questions[current].question,
      answer: e.target.value,
    };
    setLocalAnswers(temp);
  };

  const nextQuestion = () => {
    if (current < questions.length - 1) {
      setCurrent(current + 1);
    }
  };

  const previousQuestion = () => {
    if (current > 0) {
      setCurrent(current - 1);
    }
  };

  const submitInterview = async () => {
    if (isSubmitting) return;

    // Check that answers exist for all questions
    const answeredCount = questions.filter((_, idx) => localAnswers[idx]?.answer?.trim()).length;

    if (answeredCount < questions.length) {
      toast.error(`Please provide an answer for all questions (${answeredCount}/${questions.length} answered)`);
      return;
    }

    try {
      setIsSubmitting(true);
      setAnswers(localAnswers);

      const res = await API.post("/evaluation", {
        role,
        difficulty,
        answers: localAnswers,
      });

      if (res.data && res.data.overallScore !== undefined) {
        setResult(res.data);
        toast.success("Interview evaluated successfully!");
        navigate("/result");
      } else {
        toast.error("Invalid evaluation response. Please try again.");
      }
    } catch (err) {
      console.error("Evaluation Error:", err.message);
      toast.error(
        err.response?.data?.message || "Failed to evaluate interview. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentAnswer = localAnswers[current]?.answer || "";
  const wordCount = currentAnswer.trim() ? currentAnswer.trim().split(/\s+/).length : 0;
  const charCount = currentAnswer.length;
  const progressPercent = Math.round(((current + 1) / questions.length) * 100);

  return (
    <>
      <Navbar />
      <Toaster position="top-right" />

      {/* Evaluating Fullscreen Overlay */}
      {isSubmitting && (
        <div className="eval-overlay animate-fade-in">
          <div className="eval-card">
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "var(--radius-xl)",
                background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
                color: "#ffffff",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "28px",
                marginBottom: "20px",
                boxShadow: "0 0 30px rgba(99, 102, 241, 0.5)",
                animation: "pulseGlow 2s infinite ease-in-out",
              }}
            >
              <FaBrain />
            </div>

            <h2 style={{ fontSize: "22px", fontWeight: "700", color: "#f8fafc", marginBottom: "8px" }}>
              Evaluating Your Answers...
            </h2>
            <p style={{ color: "var(--text-muted)", fontSize: "14px", lineHeight: "1.6", marginBottom: "28px" }}>
              Groq AI is analyzing technical depth, design trade-offs, and communication clarity to formulate comprehensive scoring.
            </p>

            <div
              style={{
                display: "inline-block",
                width: "36px",
                height: "36px",
                border: "3px solid rgba(255, 255, 255, 0.15)",
                borderTopColor: "var(--primary)",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
              }}
            />
          </div>
        </div>
      )}

      <main className="session-page-wrapper animate-fade-in">
        <div className="session-cockpit">
          {/* Top Session Status Bar */}
          <div className="session-top-bar">
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Badge variant="primary" size="md">
                {role || "Engineering"}
              </Badge>
              <Badge variant="warning" size="md">
                {difficulty || "Medium"}
              </Badge>
            </div>

            {/* Jump Pills for Questions */}
            <div className="question-nav-pills">
              {questions.map((_, idx) => {
                const isAnswered = Boolean(localAnswers[idx]?.answer?.trim());
                const isActive = idx === current;
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`question-pill ${isActive ? "active" : ""} ${isAnswered ? "answered" : ""}`}
                    onClick={() => setCurrent(idx)}
                    title={`Question ${idx + 1}: ${isAnswered ? "Answered" : "Pending"}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Question & Answer Card */}
          <div className="session-main-card">
            {/* Progress Header */}
            <div style={{ marginBottom: "24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <span style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)" }}>
                  Question {current + 1} of {questions.length}
                </span>
                <span style={{ fontSize: "13px", fontWeight: "700", color: "#818cf8" }}>
                  {progressPercent}% Completed
                </span>
              </div>
              <div style={{ width: "100%", height: "6px", background: "rgba(255, 255, 255, 0.08)", borderRadius: "var(--radius-full)", overflow: "hidden" }}>
                <div
                  style={{
                    width: `${progressPercent}%`,
                    height: "100%",
                    background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
                    transition: "width 0.3s ease",
                  }}
                />
              </div>
            </div>

            {/* Question Display */}
            <h2 className="session-question-text">
              {questions[current].question}
            </h2>

            {/* Pro Tip Callout */}
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "10px",
                padding: "12px 16px",
                background: "rgba(99, 102, 241, 0.08)",
                border: "1px solid rgba(99, 102, 241, 0.2)",
                borderRadius: "var(--radius-md)",
                marginBottom: "20px",
                fontSize: "13px",
                color: "#c7d2fe",
              }}
            >
              <FaLightbulb style={{ color: "#facc15", marginTop: "2px", flexShrink: 0 }} />
              <span>
                <strong>Tip:</strong> Structure your answer clearly. Explain trade-offs, edge cases, underlying data structures, and production considerations.
              </span>
            </div>

            {/* Response Editor */}
            <textarea
              rows={9}
              placeholder="Type your comprehensive technical response here... Write your explanation, algorithmic approach, and code architecture."
              value={currentAnswer}
              onChange={handleAnswer}
              disabled={isSubmitting}
              className="session-textarea-modern"
            />

            {/* Word / Char Counter */}
            <div className="session-editor-meta">
              <span>{wordCount} words • {charCount} characters</span>
              <span style={{ color: wordCount >= 30 ? "var(--success)" : "var(--text-dim)" }}>
                {wordCount < 30 ? "Aim for detailed technical explanations" : "✓ Substantive response"}
              </span>
            </div>

            {/* Navigation Controls */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "28px" }}>
              <Button
                variant="outline"
                size="md"
                icon={FaArrowLeft}
                onClick={previousQuestion}
                disabled={current === 0 || isSubmitting}
              >
                Previous
              </Button>

              {current === questions.length - 1 ? (
                <Button
                  variant="success"
                  size="md"
                  iconRight={FaCheck}
                  loading={isSubmitting}
                  onClick={submitInterview}
                >
                  Submit Interview
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="md"
                  iconRight={FaArrowRight}
                  disabled={isSubmitting}
                  onClick={nextQuestion}
                >
                  Next Question
                </Button>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export default InterviewSession;