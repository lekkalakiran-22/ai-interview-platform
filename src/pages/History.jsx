import { useEffect, useState, useMemo } from "react";
import API, { getApiErrorMessage } from "../api/axios";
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
  FaLayerGroup,
  FaListOl,
} from "react-icons/fa";

const getScoreVariant = (score) => {
  if (score >= 80) return "success";
  if (score >= 60) return "warning";
  return "danger";
};

const getPracticeScoreVariant = (score) => {
  if (score >= 7.5) return "success";
  if (score >= 5) return "warning";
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

const getSessionScoreInfo = (item) => {
  if (item.averagePracticeScore !== null && item.averagePracticeScore !== undefined) {
    return {
      hasScore: true,
      label: `Avg ${item.averagePracticeScore}/10`,
      variant: getPracticeScoreVariant(item.averagePracticeScore),
      numericSort: item.averagePracticeScore * 10,
    };
  }
  if (item.completed || (item.overallScore && item.overallScore > 0)) {
    const overall = item.overallScore || 0;
    return {
      hasScore: true,
      label: `${overall}% Overall`,
      variant: getScoreVariant(overall),
      numericSort: overall,
    };
  }
  return {
    hasScore: false,
    label: "Pending Evaluation",
    variant: "secondary",
    numericSort: -1,
  };
};

function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");
  const [activeModalItem, setActiveModalItem] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState("");

  const navigate = useNavigate();

  const loadHistory = () => {
    setLoading(true);
    setError("");
    API.get("/history")
      .then((res) => {
        setHistory(res.data.history || []);
      })
      .catch((err) => {
        setError(
          getApiErrorMessage(err, "Unable to load interview history. Please check your connection.")
        );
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
          setError(
            getApiErrorMessage(err, "Unable to load interview history. Please check your connection.")
          );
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

  const openSession = async (item) => {
    setActiveModalItem(item);
    setModalLoading(true);
    setModalError("");

    try {
      const res = await API.get(`/history/${item._id}`);
      if (res.data?.success && res.data?.session) {
        setActiveModalItem(res.data.session);
      }
    } catch (err) {
      setModalError(
        getApiErrorMessage(err, "Unable to refresh session details.")
      );
    } finally {
      setModalLoading(false);
    }
  };

  // Filter and sort items
  const filteredHistory = useMemo(() => {
    return history
      .filter((item) => {
        const term = searchTerm.toLowerCase();
        const matchesRole =
          item.role?.toLowerCase().includes(term) ||
          item.technology?.toLowerCase().includes(term);
        const matchesDiff =
          selectedDifficulty === "ALL" ||
          item.difficulty?.toLowerCase() === selectedDifficulty.toLowerCase();
        return matchesRole && matchesDiff;
      })
      .sort((a, b) => {
        if (sortBy === "highest") {
          return getSessionScoreInfo(b).numericSort - getSessionScoreInfo(a).numericSort;
        }
        if (sortBy === "lowest") {
          return getSessionScoreInfo(a).numericSort - getSessionScoreInfo(b).numericSort;
        }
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
              Session History &amp; Archive
            </h1>
            <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>
              Review previous interview sessions, submitted answers, scores, strengths, and targeted improvements.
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
              placeholder="Search by role or technology..."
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
              title={searchTerm || selectedDifficulty !== "ALL" ? "No Matching Sessions" : "No Past Sessions Found"}
              description={
                searchTerm || selectedDifficulty !== "ALL"
                  ? "Try adjusting your search criteria or resetting filters."
                  : "Launch your first AI mock interview to begin building your session history."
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
              const technology = item.technology || item.role;
              const questionCount = item.questionCount ?? item.questions?.length ?? 0;
              const scoreInfo = getSessionScoreInfo(item);
              const feedbackText =
                item.feedback ||
                item.aiFeedback ||
                (item.averagePracticeScore !== null && item.averagePracticeScore !== undefined
                  ? "Practice answer evaluations recorded for this session."
                  : "Session initialized. Open to view questions and submitted answers.");

              return (
                <div className="history-card-modern" key={item._id}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px", marginBottom: "16px" }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px", flexWrap: "wrap" }}>
                        <h2 style={{ fontSize: "18px", fontWeight: "700", color: "#f8fafc" }}>
                          {item.role}
                        </h2>
                        <Badge variant="primary" size="sm">
                          <FaLayerGroup style={{ marginRight: "4px", fontSize: "10px" }} />
                          {technology}
                        </Badge>
                        <Badge variant={getDifficultyVariant(item.difficulty)} size="sm">
                          {item.difficulty || "Medium"}
                        </Badge>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: "14px", fontSize: "12px", color: "var(--text-dim)", flexWrap: "wrap" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                          <FaCalendarAlt style={{ fontSize: "11px" }} />
                          {new Date(item.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                          <FaListOl style={{ fontSize: "11px" }} />
                          {questionCount} Questions
                        </span>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <Badge variant={scoreInfo.variant} size="lg">
                        {scoreInfo.label}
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
                      <strong style={{ fontSize: "13px", color: "#f8fafc" }}>
                        {item.completed || overall > 0 ? `${technical}%` : "N/A"}
                      </strong>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <FaComments style={{ color: "#34d399", fontSize: "14px" }} />
                      <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>Communication:</span>
                      <strong style={{ fontSize: "13px", color: "#f8fafc" }}>
                        {item.completed || overall > 0 ? `${comm}%` : "N/A"}
                      </strong>
                    </div>

                    {item.averagePracticeScore !== null && item.averagePracticeScore !== undefined && (
                      <div style={{ fontSize: "13px", color: "#a5b4fc", marginLeft: "auto" }}>
                        Practice Avg: <strong>{item.averagePracticeScore}/10</strong>
                      </div>
                    )}
                  </div>

                  {/* Feedback Summary Snippet */}
                  <p style={{ fontSize: "14px", color: "var(--text-secondary)", lineHeight: "1.6", marginBottom: "18px" }}>
                    <strong style={{ color: "#a5b4fc" }}>AI Summary: </strong>
                    {feedbackText.length > 220 ? `${feedbackText.slice(0, 220)}...` : feedbackText}
                  </p>

                  {/* Action Buttons */}
                  <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                    <Button
                      variant="outline"
                      size="sm"
                      icon={FaEye}
                      onClick={() => openSession(item)}
                    >
                      Open Session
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
          onClose={() => {
            setActiveModalItem(null);
            setModalError("");
          }}
          title={`${activeModalItem.role} (${activeModalItem.difficulty || "Medium"}) — Session Breakdown`}
          maxWidth="760px"
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {modalLoading && (
              <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                Refreshing latest session details...
              </div>
            )}

            {modalError && (
              <div style={{ fontSize: "12px", color: "#fca5a5", background: "var(--danger-bg)", padding: "8px 12px", borderRadius: "var(--radius-md)" }}>
                {modalError}
              </div>
            )}

            {/* Session Metadata & Score Highlights */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "10px", textAlign: "center" }}>
              <div style={{ background: "rgba(255, 255, 255, 0.03)", padding: "12px", borderRadius: "var(--radius-md)" }}>
                <div style={{ fontSize: "15px", fontWeight: "700", color: "#f8fafc" }}>
                  {activeModalItem.technology || activeModalItem.role}
                </div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Technology</div>
              </div>

              <div style={{ background: "rgba(255, 255, 255, 0.03)", padding: "12px", borderRadius: "var(--radius-md)" }}>
                <div style={{ fontSize: "18px", fontWeight: "700", color: "#818cf8" }}>
                  {getSessionScoreInfo(activeModalItem).hasScore
                    ? getSessionScoreInfo(activeModalItem).label
                    : "Pending"}
                </div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Average Score</div>
              </div>

              <div style={{ background: "rgba(255, 255, 255, 0.03)", padding: "12px", borderRadius: "var(--radius-md)" }}>
                <div style={{ fontSize: "18px", fontWeight: "700", color: "#38bdf8" }}>
                  {activeModalItem.questionCount ?? activeModalItem.questions?.length ?? 0}
                </div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Questions</div>
              </div>

              <div style={{ background: "rgba(255, 255, 255, 0.03)", padding: "12px", borderRadius: "var(--radius-md)" }}>
                <div style={{ fontSize: "14px", fontWeight: "700", color: "#34d399" }}>
                  {new Date(activeModalItem.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Session Date</div>
              </div>
            </div>

            {/* Session-Level Strengths & Improvements */}
            {(activeModalItem.strengths?.length > 0 ||
              activeModalItem.improvements?.length > 0 ||
              activeModalItem.weaknesses?.length > 0) && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "12px" }}>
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
                {(activeModalItem.improvements?.length > 0 || activeModalItem.weaknesses?.length > 0) && (
                  <div style={{ background: "rgba(239, 68, 68, 0.06)", border: "1px solid rgba(239, 68, 68, 0.2)", borderRadius: "var(--radius-md)", padding: "12px" }}>
                    <div style={{ fontSize: "12px", fontWeight: "700", color: "#f87171", marginBottom: "8px", display: "flex", alignItems: "center", gap: "6px" }}>
                      <FaArrowRight /> Improvements
                    </div>
                    {(activeModalItem.improvements?.length > 0
                      ? activeModalItem.improvements
                      : activeModalItem.weaknesses
                    ).map((w, idx) => (
                      <div key={idx} style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "4px" }}>• {w}</div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Questions, Submitted Answers, Scores, Strengths & Improvements */}
            {activeModalItem.questions && activeModalItem.questions.length > 0 && (
              <div>
                <h3 style={{ fontSize: "14px", fontWeight: "700", color: "var(--text-primary)", marginBottom: "12px" }}>
                  Questions, Answers &amp; Per-Question Evaluations
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxHeight: "340px", overflowY: "auto", paddingRight: "4px" }}>
                  {activeModalItem.questions.map((q, idx) => {
                    const isPracticeScored =
                      Boolean(q.evaluatedAt) ||
                      (Array.isArray(q.strengths) && q.strengths.length > 0) ||
                      (typeof q.score === "number" && q.score <= 10 && Boolean(q.feedback));

                    return (
                      <div key={idx} style={{ background: "#0b1120", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", padding: "14px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px", marginBottom: "8px", flexWrap: "wrap" }}>
                          <div style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-primary)", flex: 1 }}>
                            Q{idx + 1}: {q.question}
                          </div>
                          {typeof q.score === "number" && (q.answer || isPracticeScored) && (
                            <Badge
                              variant={
                                isPracticeScored
                                  ? getPracticeScoreVariant(q.score)
                                  : getScoreVariant(q.score)
                              }
                              size="sm"
                            >
                              {isPracticeScored ? `${q.score}/10` : `${q.score}%`}
                            </Badge>
                          )}
                        </div>

                        <div style={{ fontSize: "12px", color: "var(--text-muted)", background: "rgba(255, 255, 255, 0.02)", padding: "8px 10px", borderRadius: "var(--radius-sm)", marginBottom: q.feedback || q.strengths?.length || q.improvements?.length ? "10px" : "0" }}>
                          <strong style={{ color: "var(--text-dim)" }}>Submitted Answer: </strong>
                          {q.answer || "(No answer submitted)"}
                        </div>

                        {Array.isArray(q.strengths) && q.strengths.length > 0 && (
                          <div style={{ marginBottom: "6px", fontSize: "12px", color: "#34d399" }}>
                            <strong>Strengths:</strong>
                            <ul style={{ margin: "4px 0 0", paddingLeft: "18px", color: "var(--text-secondary)" }}>
                              {q.strengths.map((s, sIdx) => (
                                <li key={sIdx}>{s}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {Array.isArray(q.improvements) && q.improvements.length > 0 && (
                          <div style={{ marginBottom: "6px", fontSize: "12px", color: "#fbbf24" }}>
                            <strong>Improvements:</strong>
                            <ul style={{ margin: "4px 0 0", paddingLeft: "18px", color: "var(--text-secondary)" }}>
                              {q.improvements.map((imp, iIdx) => (
                                <li key={iIdx}>{imp}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {q.feedback && (
                          <div style={{ fontSize: "12px", color: "#a5b4fc", lineHeight: 1.5 }}>
                            <strong>Feedback: </strong>{q.feedback}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* AI Summary */}
            {(activeModalItem.feedback || activeModalItem.aiFeedback) && (
              <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", padding: "14px" }}>
                <div style={{ fontSize: "12px", fontWeight: "700", color: "#a5b4fc", marginBottom: "6px" }}>
                  Executive Synthesis
                </div>
                <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.6", margin: 0 }}>
                  {activeModalItem.feedback || activeModalItem.aiFeedback}
                </p>
              </div>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}

export default History;