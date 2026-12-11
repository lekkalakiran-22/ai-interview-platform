import { FaBars, FaShieldAlt } from "react-icons/fa";

function AdminNavbar({ setShowSidebar }) {
  const admin = (() => {
    try {
      return JSON.parse(localStorage.getItem("admin") || "{}");
    } catch {
      return {};
    }
  })();

  return (
    <header className="admin-navbar">
      <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
        <button
          className="menu-btn"
          onClick={() => setShowSidebar(true)}
          aria-label="Toggle Navigation Menu"
        >
          <FaBars />
        </button>

        <div className="admin-navbar-breadcrumb" style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
          <span style={{ fontSize: "14px", fontWeight: "600", color: "#f8fafc", whiteSpace: "nowrap" }}>
            Admin Portal
          </span>
          <span className="admin-navbar-crumb-sub" style={{ fontSize: "12px", color: "var(--text-dim)" }}>/</span>
          <span className="admin-navbar-crumb-sub" style={{ fontSize: "13px", color: "var(--text-muted)" }}>
            Overview
          </span>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "4px 12px 4px 6px",
            background: "rgba(139, 92, 246, 0.12)",
            border: "1px solid rgba(139, 92, 246, 0.25)",
            borderRadius: "var(--radius-full)",
            maxWidth: "100%",
          }}
        >
          <div
            style={{
              width: "26px",
              height: "26px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "11px",
              flexShrink: 0,
            }}
          >
            <FaShieldAlt />
          </div>
          <span className="admin-navbar-user" style={{ fontSize: "13px", fontWeight: "600", color: "#f8fafc" }}>
            {admin?.name || "Administrator"}
          </span>
        </div>
      </div>
    </header>
  );
}

export default AdminNavbar;