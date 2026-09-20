import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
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
  { count: 3, time: "8 mins" },
  { count: 5, time: "15 mins", recommended: true },
  { count: 10, time: "30 mins" },
  { count: 15, time: "45 mins" },
];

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

  // Set default role if empty
  const activeRole = role || "MERN";

  const startInterview = async () => {
    if (!activeRole || !activeRole.trim()) {
      toast.error("Please select an interview role.");
      return;
    }

    try {
      setLoading(true);

      const res = await API.post("/interview/start", {
        role: activeRole.trim(),
        difficulty: difficulty || "Medium",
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
                onClick={() => setRole(r.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && setRole(r.id)}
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
                onClick={() => setDifficulty(d.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && setDifficulty(d.id)}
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
                onClick={() => setQuestionCount(q.count)}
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

        {/* Setup Summary Action Bar */}
        <div className="setup-summary-bar">
          <div>
            <div style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-dim)", marginBottom: "4px" }}>
              Session Configuration
            </div>
            <div style={{ fontSize: "16px", fontWeight: "700", color: "var(--text-primary)" }}>
              {activeRole} • {difficulty || "Medium"} • {questionCount} Questions (~{selectedCountObj.time})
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