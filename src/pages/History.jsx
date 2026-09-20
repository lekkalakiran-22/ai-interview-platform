import { useEffect, useState, useMemo } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import EmptyState from "../components/ui/EmptyState";
import Skeleton from "../components/ui/Skeleton";
import {
  FaCalendarAlt,
  FaRedo,
  FaSearch,
  FaCode,
  FaComments,
  FaEye,
  FaCheckCircle,
  FaArrowRight,
  FaTerminal,
} from "react-icons/fa";

function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");
  const [activeModalItem, setActiveModalItem] = useState(null);

  const navigate = useNavigate();

  const loadHistory = () => {
    setLoading(true);
    setError("");
    API.get("/history")
      .then((res) => {
        setHistory(res.data.history || []);
      })
      .catch((err) => {
        console.error("Fetch History Error:", err.message);
        setError("Unable to load interview history. Please check your connection.");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    let ignore = false;

    API.get("/history")
      .then((res) => {
        if (!ignore) {
          setHistory(res.data.history || []);
        }
      })
      .catch((err) => {
        if (!ignore) {
          console.error("Fetch History Error:", err.message);
          setError("Unable to load interview history. Please check your connection.");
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
  }, []);

  const getScoreVariant = (score) => {
    if (score >= 80) return "success";
    if (score >= 60) return "warning";
    return "danger";
  };

  const getDifficultyVariant = (diff) => {
    switch (diff?.toLowerCase()) {
      case "easy":
        return "success";
      case "medium":
        return "warning";
      case "hard":
        return "danger";
      default:
        return "primary";
    }
  };

  // Filter and sort items
  const filteredHistory = useMemo(() => {
    return history
      .filter((item) => {
        const matchesRole = item.role?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDiff =
          selectedDifficulty === "ALL" ||
          item.difficulty?.toLowerCase() === selectedDifficulty.toLowerCase();
        return matchesRole && matchesDiff;
      })
      .sort((a, b) => {
        if (sortBy === "highest") return (b.overallScore || 0) - (a.overallScore || 0);
        if (sortBy === "lowest") return (a.overallScore || 0) - (b.overallScore || 0);
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }, [history, searchTerm, selectedDifficulty, sortBy]);

  return (
    <>
      <Navbar />

      <main className="dashboard-page-container animate-fade-in">
        {/* Header Title Bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <h1 style={{ fontSize: "28px", fontWeight: "700", color: "#f8fafc", marginBottom: "6px" }}>
              Interview History &amp; Archive
            </h1>
            <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
              Track past simulation benchmarks, inspect granular AI diagnostics, and retake targeted interviews.
            </p>
          </div>

          <Button
            variant="primary"
            size="md"
            icon={FaTerminal}
            onClick={() => navigate("/interview")}
          >
            New Interview
          </Button>
        </div>

        {/* Filter & Search Bar */}
        <div className="history-filters-bar">
          <div style={{ position: "relative", flex: 1, minWidth: "220px" }}>
            <FaSearch style={{ position: "absolute", left: "14px", top: "14px", color: "var(--text-dim)", fontSize: "14px" }} />
            <input
              type="text"
              placeholder="Search by engineering role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="ui-input auth-input-with-left-icon"
              style={{ width: "100%" }}
            />
          </div>

          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="ui-select"
            style={{ width: "160px" }}
          >
            <option value="ALL">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="ui-select"
            style={{ width: "160px" }}
          >
            <option value="newest">Newest First</option>
            <option value="highest">Highest Score</option>
            <option value="lowest">Lowest Score</option>
          </select>
        </div>

        {/* Loading State */}
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} height="160px" borderRadius="var(--radius-xl)" />
            ))}
          </div>
        ) : error ? (
          <div style={{ background: "rgba(239, 68, 68, 0.08)", border: "1px solid rgba(239, 68, 68, 0.25)", borderRadius: "var(--radius-xl)", padding: "32px", textAlign: "center" }}>
            <p style={{ color: "#f87171", marginBottom: "16px" }}>{error}</p>
            <Button variant="secondary" size="md" onClick={loadHistory}>
              Retry Loading
            </Button>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="dash-card">
            <EmptyState
              icon={FaTerminal}
              title={searchTerm || selectedDifficulty !== "ALL" ? "No Matching Interviews" : "No Past Interviews Found"}
              description={
                searchTerm || selectedDifficulty !== "ALL"
                  ? "Try adjusting your search criteria or resetting filters."
                  : "Launch your first AI mock interview to begin your technical preparation archive."
              }
              actionText="Start Interview"
              onAction={() => navigate("/interview")}
            />
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {filteredHistory.map((item) => {
              const overall = item.overallScore || 0;
              const technical = item.technicalScore || overall;
              const comm = item.communicationScore || overall;
              const feedbackText = item.feedback || item.aiFeedback || "Evaluation completed.";

              return (
                <div className="history-card-modern" key={item._id}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                        <h2 style={{ fontSize: "18px", fontWeight: "700", color: "#f8fafc" }}>
                          {item.role}
                        </h2>
                        <Badge variant={getDifficultyVariant(item.difficulty)} size="sm">
                          {item.difficulty || "Medium"}
                        </Badge>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "var(--text-dim)" }}>
                        <FaCalendarAlt style={{ fontSize: "11px" }} />
                        <span>
                          {new Date(item.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <Badge variant={getScoreVariant(overall)} size="lg">
                        {overall}% Overall
                      </Badge>
                    </div>
                  </div>

                  {/* Sub-Scores Row */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "24px",
                      padding: "12px 16px",
                      background: "rgba(255, 255, 255, 0.03)",
                      borderRadius: "var(--radius-md)",
                      marginBottom: "16px",
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <FaCode style={{ color: "#38bdf8", fontSize: "14px" }} />
                      <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>Technical Depth:</span>
                      <strong style={{ fontSize: "13px", color: "#f8fafc" }}>{technical}%</strong>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <FaComments style={{ color: "#34d399", fontSize: "14px" }} />
                      <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>Communication:</span>
                      <strong style={{ fontSize: "13px", color: "#f8fafc" }}>{comm}%</strong>
                    </div>

                    {item.questions && (
                      <div style={{ fontSize: "13px", color: "var(--text-dim)", marginLeft: "auto" }}>
                        {item.questions.length} Questions Evaluated
                      </div>
                    )}
                  </div>

                  {/* Feedback Summary Snippet */}
                  <p style={{ fontSize: "14px", color: "var(--text-secondary)", lineHeight: "1.6", marginBottom: "18px" }}>
                    <strong style={{ color: "#a5b4fc" }}>AI Feedback: </strong>
                    {feedbackText.length > 220 ? `${feedbackText.slice(0, 220)}...` : feedbackText}
                  </p>

                  {/* Action Buttons */}
                  <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "10px" }}>
                    <Button
                      variant="outline"
                      size="sm"
                      icon={FaEye}
                      onClick={() => setActiveModalItem(item)}
                    >
                      View Breakdown
                    </Button>

                    <Button
                      variant="secondary"
                      size="sm"
                      icon={FaRedo}
                      onClick={() => navigate("/interview")}
                    >
                      Retake
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Detail Breakdown Modal */}
      {activeModalItem && (
        <Modal
          isOpen={Boolean(activeModalItem)}
          onClose={() => setActiveModalItem(null)}
          title={`${activeModalItem.role} (${activeModalItem.difficulty}) - Evaluation Details`}
          maxWidth="700px"
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {/* Score Highlights */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", textAlign: "center" }}>
              <div style={{ background: "rgba(255, 255, 255, 0.03)", padding: "12px", borderRadius: "var(--radius-md)" }}>
                <div style={{ fontSize: "18px", fontWeight: "700", color: "#818cf8" }}>{activeModalItem.overallScore}%</div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Overall</div>
              </div>
              <div style={{ background: "rgba(255, 255, 255, 0.03)", padding: "12px", borderRadius: "var(--radius-md)" }}>
                <div style={{ fontSize: "18px", fontWeight: "700", color: "#38bdf8" }}>{activeModalItem.technicalScore || activeModalItem.overallScore}%</div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Technical</div>
              </div>
              <div style={{ background: "rgba(255, 255, 255, 0.03)", padding: "12px", borderRadius: "var(--radius-md)" }}>
                <div style={{ fontSize: "18px", fontWeight: "700", color: "#34d399" }}>{activeModalItem.communicationScore || activeModalItem.overallScore}%</div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Communication</div>
              </div>
            </div>

            {/* Strengths & Weaknesses */}
            {(activeModalItem.strengths?.length > 0 || activeModalItem.weaknesses?.length > 0) && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                {activeModalItem.strengths?.length > 0 && (
                  <div style={{ background: "rgba(16, 185, 129, 0.06)", border: "1px solid rgba(16, 185, 129, 0.2)", borderRadius: "var(--radius-md)", padding: "12px" }}>
                    <div style={{ fontSize: "12px", fontWeight: "700", color: "#34d399", marginBottom: "8px", display: "flex", alignItems: "center", gap: "6px" }}>
                      <FaCheckCircle /> Key Strengths
                    </div>
                    {activeModalItem.strengths.map((s, idx) => (
                      <div key={idx} style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "4px" }}>• {s}</div>
                    ))}
                  </div>
                )}
                {activeModalItem.weaknesses?.length > 0 && (
                  <div style={{ background: "rgba(239, 68, 68, 0.06)", border: "1px solid rgba(239, 68, 68, 0.2)", borderRadius: "var(--radius-md)", padding: "12px" }}>
                    <div style={{ fontSize: "12px", fontWeight: "700", color: "#f87171", marginBottom: "8px", display: "flex", alignItems: "center", gap: "6px" }}>
                      <FaArrowRight /> Improvement Areas
                    </div>
                    {activeModalItem.weaknesses.map((w, idx) => (
                      <div key={idx} style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "4px" }}>• {w}</div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Questions Evaluated */}
            {activeModalItem.questions && activeModalItem.questions.length > 0 && (
              <div>
                <h3 style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-primary)", marginBottom: "12px" }}>
                  Questions &amp; Candidate Answers
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxHeight: "260px", overflowY: "auto", paddingRight: "4px" }}>
                  {activeModalItem.questions.map((q, idx) => (
                    <div key={idx} style={{ background: "#0b1120", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", padding: "12px" }}>
                      <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-primary)", marginBottom: "6px" }}>
                        Q{idx + 1}: {q.question}
                      </div>
                      <div style={{ fontSize: "12px", color: "var(--text-muted)", background: "rgba(255, 255, 255, 0.02)", padding: "8px", borderRadius: "var(--radius-sm)", marginBottom: q.feedback ? "6px" : "0" }}>
                        <strong style={{ color: "var(--text-dim)" }}>Your Answer: </strong>
                        {q.answer || "(No response provided)"}
                      </div>
                      {q.feedback && (
                        <div style={{ fontSize: "11px", color: "#a5b4fc" }}>
                          <strong>Feedback: </strong>{q.feedback}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AI Summary */}
            <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", padding: "14px" }}>
              <div style={{ fontSize: "12px", fontWeight: "700", color: "#a5b4fc", marginBottom: "6px" }}>
                Executive Synthesis
              </div>
              <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6", margin: 0 }}>
                {activeModalItem.feedback || activeModalItem.aiFeedback}
              </p>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

export default History;