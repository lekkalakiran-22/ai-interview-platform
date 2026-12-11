import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API, { getApiErrorMessage } from "../api/axios";
import { useInterview } from "../context/useInterview";
import Navbar from "../components/Navbar";
import toast, { Toaster } from "react-hot-toast";
import {
  FaReact,
  FaNodeJs,
  FaPython,
  FaJava,
  FaDatabase,
  FaCode,
  FaCloud,
  FaLaptopCode,
  FaLayerGroup,
  FaArrowRight,
  FaClock,
  FaSlidersH,
  FaCheckCircle,
  FaCheck,
} from "react-icons/fa";
import Button from "../components/ui/Button";

const ROLES = [
  {
    id: "React",
    name: "React Frontend",
    desc: "Hooks, state, DOM rendering & performance",
    icon: FaReact,
    color: "#38bdf8",
  },
  {
    id: "Node.js",
    name: "Node.js Backend",
    desc: "Event loop, streams, REST, clustering & auth",
    icon: FaNodeJs,
    color: "#22c55e",
  },
  {
    id: "MERN",
    name: "MERN Stack",
    desc: "Full-stack integration, MongoDB, Express & React",
    icon: FaLayerGroup,
    color: "#818cf8",
  },
  {
    id: "Full Stack Developer",
    name: "Full Stack Engineer",
    desc: "End-to-end architecture, API contracts & databases",
    icon: FaLaptopCode,
    color: "#6366f1",
  },
  {
    id: "Python",
    name: "Python Developer",
    desc: "Data models, generators, async & OOP design",
    icon: FaPython,
    color: "#eab308",
  },
  {
    id: "Java",
    name: "Java Engineer",
    desc: "JVM internals, concurrency, Spring & memory",
    icon: FaJava,
    color: "#f97316",
  },
  {
    id: "SQL",
    name: "Database / SQL",
    desc: "Query optimization, indexing, ACID & normalization",
    icon: FaDatabase,
    color: "#06b6d4",
  },
  {
    id: "DSA",
    name: "Algorithms & DSA",
    desc: "Trees, graphs, dynamic programming & complexity",
    icon: FaCode,
    color: "#ec4899",
  },
  {
    id: "DevOps",
    name: "Cloud & DevOps",
    desc: "Docker, Kubernetes, CI/CD pipelines & reliability",
    icon: FaCloud,
    color: "#a855f7",
  },
];

const DIFFICULTIES = [
  {
    id: "Easy",
    title: "Easy",
    subtitle: "Fundamentals & Syntax",
    desc: "Core concepts, language mechanics & basic problem solving.",
    accent: "#10b981",
  },
  {
    id: "Medium",
    title: "Medium",
    subtitle: "Practical & Trade-offs",
    desc: "Real-world engineering, edge cases & system considerations.",
    accent: "#f59e0b",
  },
  {
    id: "Hard",
    title: "Hard",
    subtitle: "Internals & High Scale",
    desc: "Deep runtime internals, distributed challenges & concurrency.",
    accent: "#ef4444",
  },
];

const QUESTION_COUNTS = [
  { count: 5, time: "15 mins", recommended: true },
  { count: 10, time: "30 mins" },
  { count: 15, time: "45 mins" },
  { count: 20, time: "60 mins" },
];

function Interview() {
  const [questionCount, setQuestionCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [generationError, setGenerationError] = useState("");

  const {
    role,
    setRole,
    difficulty,
    setDifficulty,
    setQuestions,
    setInterviewId,
  } = useInterview();

  const navigate = useNavigate();

  // Set default role if empty
  const activeRole = role || "MERN";
  const activeDifficulty = difficulty || "Medium";

  const startInterview = async () => {
    if (loading) return;

    if (!activeRole || !activeRole.trim()) {
      const msg = "Please select an interview role.";
      setGenerationError(msg);
      toast.error(msg);
      return;
    }

    try {
      setLoading(true);
      setGenerationError("");

      const res = await API.post(
        "/interview/start",
        {
          role: activeRole.trim(),
          technology: activeRole.trim(),
          difficulty: activeDifficulty,
          questions: questionCount,
        },
        { skipWakeupNotice: true }
      );

      if (
        res.data?.success &&
        Array.isArray(res.data.questions) &&
        res.data.questions.length === questionCount
      ) {
        setInterviewId(res.data.interviewId || null);
        setQuestions(res.data.questions);
        toast.success(`Generated ${res.data.questions.length} ${activeDifficulty} questions!`);
        navigate("/interview-session");
      } else {
        const msg = `Unable to generate all ${questionCount} interview questions. Please try again.`;
        setGenerationError(msg);
        toast.error(msg);
      }
    } catch (err) {
      const msg = getApiErrorMessage(
        err,
        "Failed to generate interview questions. Please try again."
      );
      setGenerationError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const selectedCountObj = QUESTION_COUNTS.find((q) => q.count === questionCount) || {
    count: questionCount,
    time: `${questionCount * 3} mins`,
  };

  return (
    <>
      <Navbar />
      <Toaster position="top-right" />

      <main className="interview-setup-container animate-fade-in">
        <div className="setup-hero">
          <h1>Configure AI Mock Interview</h1>
          <p>
            Choose your target engineering role, calibration difficulty, and question depth to launch an adaptive AI simulation.
          </p>
        </div>

        {/* 1. Target Role Selection */}
        <div className="setup-section-title">
          <FaSlidersH style={{ color: "var(--primary)" }} />
          <span>1. Select Target Engineering Role</span>
        </div>

        <div className="role-cards-grid">
          {ROLES.map((r) => {
            const Icon = r.icon;
            const isSelected = activeRole === r.id;
            return (
              <div
                key={r.id}
                className={`role-card-item ${isSelected ? "selected" : ""}`}
                onClick={() => {
                  if (loading) return;
                  setGenerationError("");
                  setRole(r.id);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !loading) {
                    setGenerationError("");
                    setRole(r.id);
                  }
                }}
              >
                <div
                  className="role-card-icon"
                  style={{
                    background: `${r.color}20`,
                    color: r.color,
                  }}
                >
                  <Icon />
                </div>

                <div className="role-card-info" style={{ flex: 1 }}>
                  <h3>{r.name}</h3>
                  <p>{r.desc}</p>
                </div>

                {isSelected && (
                  <FaCheckCircle
                    style={{
                      color: "var(--primary)",
                      fontSize: "16px",
                      position: "absolute",
                      top: "12px",
                      right: "12px",
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* 2. Difficulty Level */}
        <div className="setup-section-title">
          <FaSlidersH style={{ color: "var(--warning)" }} />
          <span>2. Select Difficulty Calibration</span>
        </div>

        <div className="difficulty-grid">
          {DIFFICULTIES.map((d) => {
            const isSelected = (difficulty || "Medium") === d.id;
            return (
              <div
                key={d.id}
                className={`difficulty-card-item ${isSelected ? "selected" : ""}`}
                onClick={() => {
                  if (loading) return;
                  setGenerationError("");
                  setDifficulty(d.id);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !loading) {
                    setGenerationError("");
                    setDifficulty(d.id);
                  }
                }}
                style={{
                  borderColor: isSelected ? d.accent : "var(--border-subtle)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "3px 10px",
                      borderRadius: "var(--radius-full)",
                      background: `${d.accent}22`,
                      color: d.accent,
                      fontSize: "12px",
                      fontWeight: "700",
                    }}
                  >
                    {d.title}
                  </span>
                  {isSelected && <FaCheck style={{ color: d.accent, fontSize: "12px" }} />}
                </div>

                <h3 style={{ fontSize: "14px", fontWeight: "600", color: "var(--text-primary)", marginBottom: "4px" }}>
                  {d.subtitle}
                </h3>
                <p style={{ fontSize: "12px", color: "var(--text-muted)", lineHeight: 1.4 }}>
                  {d.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* 3. Question Count */}
        <div className="setup-section-title">
          <FaClock style={{ color: "#38bdf8" }} />
          <span>3. Number of Questions &amp; Session Duration</span>
        </div>

        <div className="question-count-selector">
          {QUESTION_COUNTS.map((q) => {
            const isSelected = questionCount === q.count;
            return (
              <button
                key={q.count}
                type="button"
                className={`count-pill-btn ${isSelected ? "selected" : ""}`}
                onClick={() => {
                  setGenerationError("");
                  setQuestionCount(q.count);
                }}
                disabled={loading}
              >
                <span>{q.count} Questions</span>
                <span style={{ opacity: 0.75, fontSize: "12px" }}>({q.time})</span>
                {q.recommended && !isSelected && (
                  <span
                    style={{
                      fontSize: "10px",
                      background: "rgba(99, 102, 241, 0.2)",
                      color: "#a5b4fc",
                      padding: "2px 6px",
                      borderRadius: "var(--radius-full)",
                      marginLeft: "2px",
                    }}
                  >
                    Recommended
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {loading && (
          <div
            role="status"
            aria-live="polite"
            style={{
              marginBottom: "16px",
              padding: "12px 16px",
              borderRadius: "var(--radius-lg)",
              background: "rgba(99, 102, 241, 0.1)",
              border: "1px solid rgba(99, 102, 241, 0.3)",
              color: "#c7d2fe",
              fontSize: "13px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <span
              style={{
                width: "14px",
                height: "14px",
                border: "2px solid rgba(99, 102, 241, 0.3)",
                borderTopColor: "var(--primary)",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
                flexShrink: 0,
              }}
            />
            <span>
              Generating {questionCount} {activeDifficulty} interview questions for {activeRole}...
            </span>
          </div>
        )}

        {generationError && (
          <div
            role="alert"
            style={{
              marginBottom: "16px",
              padding: "12px 16px",
              borderRadius: "var(--radius-lg)",
              background: "var(--danger-bg)",
              border: "1px solid var(--danger-border)",
              color: "#fca5a5",
              fontSize: "13px",
              lineHeight: 1.5,
            }}
          >
            {generationError}
          </div>
        )}

        {/* Setup Summary Action Bar */}
        <div className="setup-summary-bar">
          <div>
            <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-dim)", marginBottom: "4px" }}>
              Session Configuration
            </div>
            <div style={{ fontSize: "16px", fontWeight: "700", color: "var(--text-primary)" }}>
              {activeRole} • {activeDifficulty} • {questionCount} Questions (~{selectedCountObj.time})
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            loading={loading}
            iconRight={FaArrowRight}
            onClick={startInterview}
          >
            {loading ? "Generating Questions with AI..." : "Launch Interview Session"}
          </Button>
        </div>
      </main>
    </>
  );
}

export default Interview;