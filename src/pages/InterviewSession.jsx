import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useInterview } from "../context/useInterview";
import API from "../api/axios";
import toast, { Toaster } from "react-hot-toast";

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
      <div className="session-container">
        <div className="question-card" style={{ textAlign: "center" }}>
          <h2>No Active Interview Found</h2>
          <p style={{ margin: "16px 0", color: "#94a3b8" }}>
            Please configure and start an interview first.
          </p>
          <button
            onClick={() => navigate("/interview")}
            style={{ padding: "12px 24px", background: "#3b82f6", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" }}
          >
            Start New Interview
          </button>
        </div>
      </div>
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

  const progressPercent = Math.round(((current + 1) / questions.length) * 100);

  if (isSubmitting) {
    return (
      <div className="session-container">
        <div className="question-card" style={{ textAlign: "center", padding: "50px 30px" }}>
          <div className="evaluating-indicator">
            <h2 style={{ fontSize: "24px", marginBottom: "16px", color: "#3b82f6" }}>
              Evaluating Your Interview...
            </h2>
            <p style={{ color: "#94a3b8", marginBottom: "24px", fontSize: "16px", lineHeight: "1.6" }}>
              Our AI is reviewing your answers for technical correctness, clarity, and industry best practices.
            </p>
            <div style={{ display: "inline-block", width: "40px", height: "40px", border: "4px solid #334155", borderTopColor: "#3b82f6", borderRadius: "50%", animation: "spin 1s linear infinite" }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" />
      <div className="session-container">
        <div className="question-card">
          {/* Progress Header */}
          <div style={{ marginBottom: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <span style={{ fontSize: "14px", fontWeight: "600", color: "#94a3b8" }}>
                Question {current + 1} of {questions.length}
              </span>
              <span style={{ fontSize: "14px", fontWeight: "600", color: "#3b82f6" }}>
                {progressPercent}% Completed
              </span>
            </div>
            <div style={{ width: "100%", height: "8px", background: "#334155", borderRadius: "4px", overflow: "hidden" }}>
              <div
                style={{
                  width: `${progressPercent}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, #3b82f6, #60a5fa)",
                  transition: "width 0.3s ease",
                }}
              />
            </div>
          </div>

          <h3 style={{ fontSize: "20px", lineHeight: "1.5", color: "#f8fafc", marginBottom: "20px" }}>
            {questions[current].question}
          </h3>

          <textarea
            rows="8"
            placeholder="Type your detailed answer here... Include technical concepts, examples, and trade-offs."
            value={localAnswers[current]?.answer || ""}
            onChange={handleAnswer}
            disabled={isSubmitting}
            style={{ width: "100%", padding: "16px", borderRadius: "8px", border: "1px solid #334155", background: "#0f172a", color: "#f8fafc", fontSize: "15px", fontFamily: "inherit", resize: "vertical", boxSizing: "border-box" }}
          />

          <div className="buttons" style={{ display: "flex", justifyContent: "space-between", marginTop: "20px" }}>
            <button
              onClick={previousQuestion}
              disabled={current === 0 || isSubmitting}
              style={{ opacity: current === 0 ? 0.5 : 1 }}
            >
              ← Previous
            </button>

            {current === questions.length - 1 ? (
              <button
                onClick={submitInterview}
                disabled={isSubmitting}
                style={{ background: "#10b981", opacity: isSubmitting ? 0.7 : 1 }}
              >
                {isSubmitting ? "Submitting..." : "Submit Interview"}
              </button>
            ) : (
              <button onClick={nextQuestion} disabled={isSubmitting}>
                Next →
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default InterviewSession;