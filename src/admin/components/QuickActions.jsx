import { useNavigate } from "react-router-dom";
import { FaUsers, FaUserTie, FaFileAlt, FaChartBar, FaChevronRight } from "react-icons/fa";

function QuickActions() {
  const navigate = useNavigate();

  return (
    <div className="quick-card">
      <h2>Quick Actions</h2>

      <button onClick={() => navigate("/admin/users")}>
        <FaUsers style={{ color: "#60a5fa" }} />
        <span style={{ flex: 1 }}>Manage Users</span>
        <FaChevronRight style={{ fontSize: "11px", color: "var(--text-dim)" }} />
      </button>

      <button onClick={() => navigate("/admin/interviews")}>
        <FaUserTie style={{ color: "#c084fc" }} />
        <span style={{ flex: 1 }}>Interviews</span>
        <FaChevronRight style={{ fontSize: "11px", color: "var(--text-dim)" }} />
      </button>

      <button onClick={() => navigate("/admin/resumes")}>
        <FaFileAlt style={{ color: "#34d399" }} />
        <span style={{ flex: 1 }}>Resume Reports</span>
        <FaChevronRight style={{ fontSize: "11px", color: "var(--text-dim)" }} />
      </button>

      <button onClick={() => navigate("/admin/analytics")}>
        <FaChartBar style={{ color: "#fb923c" }} />
        <span style={{ flex: 1 }}>Analytics</span>
        <FaChevronRight style={{ fontSize: "11px", color: "var(--text-dim)" }} />
      </button>
    </div>
  );
}

export default QuickActions;