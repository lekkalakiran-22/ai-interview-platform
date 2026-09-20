import { useNavigate } from "react-router-dom";
import Badge from "./ui/Badge";
import EmptyState from "./ui/EmptyState";
import { FaTerminal, FaChevronRight } from "react-icons/fa";

function RecentInterviews({ interviews = [] }) {
  const navigate = useNavigate();

  const getScoreBadgeVariant = (score) => {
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

  return (
    <div className="dash-card">
      <div className="dash-card-header">
        <div>
          <h2>Recent Interviews</h2>
          <p>Your latest AI evaluation sessions</p>
        </div>

        {interviews.length > 0 && (
          <button
            onClick={() => navigate("/history")}
            style={{
              background: "none",
              border: "none",
              color: "#818cf8",
              fontSize: "13px",
              fontWeight: "600",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <span>View All</span>
            <FaChevronRight style={{ fontSize: "10px" }} />
          </button>
        )}
      </div>

      {interviews.length === 0 ? (
        <EmptyState
          icon={FaTerminal}
          title="No Interviews Conducted Yet"
          description="Start your first AI simulation to build your technical assessment history."
          actionText="Start Interview"
          onAction={() => navigate("/interview")}
        />
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="recent-table-modern">
            <thead>
              <tr>
                <th>Target Role</th>
                <th>Difficulty</th>
                <th>Overall Score</th>
                <th>Date</th>
                <th style={{ textAlign: "right" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {interviews.map((item) => (
                <tr key={item._id}>
                  <td style={{ fontWeight: "600", color: "var(--text-primary)" }}>
                    {item.role}
                  </td>
                  <td>
                    <Badge variant={getDifficultyVariant(item.difficulty)} size="sm">
                      {item.difficulty || "Medium"}
                    </Badge>
                  </td>
                  <td>
                    <Badge variant={getScoreBadgeVariant(item.overallScore)} size="sm">
                      {item.overallScore}%
                    </Badge>
                  </td>
                  <td style={{ color: "var(--text-muted)", fontSize: "13px" }}>
                    {new Date(item.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <button
                      onClick={() => navigate("/history")}
                      style={{
                        background: "rgba(255, 255, 255, 0.05)",
                        border: "1px solid var(--border-subtle)",
                        borderRadius: "var(--radius-sm)",
                        color: "var(--text-secondary)",
                        padding: "4px 10px",
                        fontSize: "12px",
                        cursor: "pointer",
                        transition: "all var(--transition-fast)",
                      }}
                    >
                      Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default RecentInterviews;