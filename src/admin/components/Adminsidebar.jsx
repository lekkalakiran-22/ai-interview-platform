import { NavLink, useNavigate } from "react-router-dom";
import {
  FaTachometerAlt,
  FaUsers,
  FaUserTie,
  FaFileAlt,
  FaChartBar,
  FaUserCircle,
  FaSignOutAlt,
  FaTimes,
  FaShieldAlt,
} from "react-icons/fa";

function AdminSidebar({
  showSidebar,
  setShowSidebar,
}) {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    navigate("/admin/login");
  };

  const closeSidebar = () => {
    if (window.innerWidth <= 768) {
      setShowSidebar(false);
    }
  };

  return (
    <>
      {showSidebar && (
        <div
          className="sidebar-overlay"
          onClick={() => setShowSidebar(false)}
        />
      )}

      <div
        className={`admin-sidebar ${
          showSidebar ? "show" : ""
        }`}
      >
        <button
          className="close-sidebar"
          onClick={() => setShowSidebar(false)}
          aria-label="Close Sidebar"
        >
          <FaTimes />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "8px 12px", marginBottom: "20px" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "var(--radius-md)",
              background: "linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffffff",
              fontSize: "16px",
              boxShadow: "0 0 15px rgba(139, 92, 246, 0.4)",
            }}
          >
            <FaShieldAlt />
          </div>
          <div>
            <div style={{ fontSize: "16px", fontWeight: "700", color: "#f8fafc", letterSpacing: "-0.01em" }}>
              PrepAI
            </div>
            <div style={{ fontSize: "11px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em", color: "#a78bfa" }}>
              Admin Console
            </div>
          </div>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: "6px", flex: 1 }}>
          <NavLink
            to="/admin/dashboard"
            onClick={closeSidebar}
          >
            <FaTachometerAlt />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/admin/users"
            onClick={closeSidebar}
          >
            <FaUsers />
            <span>Users</span>
          </NavLink>

          <NavLink
            to="/admin/interviews"
            onClick={closeSidebar}
          >
            <FaUserTie />
            <span>Interviews</span>
          </NavLink>

          <NavLink
            to="/admin/resumes"
            onClick={closeSidebar}
          >
            <FaFileAlt />
            <span>Resume Reports</span>
          </NavLink>

          <NavLink
            to="/admin/analytics"
            onClick={closeSidebar}
          >
            <FaChartBar />
            <span>Analytics</span>
          </NavLink>

          <NavLink
            to="/admin/profile"
            onClick={closeSidebar}
          >
            <FaUserCircle />
            <span>Admin Profile</span>
          </NavLink>
        </nav>

        <div style={{ paddingTop: "16px", borderTop: "1px solid rgba(255, 255, 255, 0.08)" }}>
          <button
            onClick={logout}
            style={{ width: "100%", color: "#f87171" }}
          >
            <FaSignOutAlt />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </>
  );
}

export default AdminSidebar;