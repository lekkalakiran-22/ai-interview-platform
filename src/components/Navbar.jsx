import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API, { SERVER_URL } from "../api/axios";
import {
  FaBrain,
  FaChartLine,
  FaTerminal,
  FaHistory,
  FaFileAlt,
  FaUserCircle,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaChevronDown,
} from "react-icons/fa";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const menuRef = useRef();

  useEffect(() => {
    let isMounted = true;

    const fetchUser = () => {
      API.get("/dashboard")
        .then((res) => {
          if (isMounted && res.data?.user) {
            setUser(res.data.user);
          }
        })
        .catch((err) => {
          console.error("Navbar User Load Error:", err.message);
        });
    };

    fetchUser();

    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth > 860) {
        setMobileMenu(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        setMobileMenu(false);
      }
    };

    const handleUserUpdated = () => {
      fetchUser();
    };

    document.addEventListener("click", close);
    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("userUpdated", handleUserUpdated);

    return () => {
      isMounted = false;
      document.removeEventListener("click", close);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("userUpdated", handleUserUpdated);
    };
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenu) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenu]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleNav = (path) => {
    navigate(path);
    setMobileMenu(false);
    setOpen(false);
  };

  const isInterviewActive =
    location.pathname === "/interview" ||
    location.pathname === "/interview-session" ||
    location.pathname === "/result";

  return (
    <>
      <nav className="navbar-modern">
      {/* Brand / Logo */}
      <div className="nav-brand" onClick={() => handleNav("/dashboard")}>
        <div className="nav-brand-icon">
          <FaBrain />
        </div>
        <span className="nav-brand-title">PrepAI</span>
        <span className="nav-brand-badge">Platform</span>
      </div>

      {/* Desktop Links */}
      <div className="nav-links-desktop">
        <button
          className={`nav-item-btn ${location.pathname === "/dashboard" ? "active" : ""}`}
          onClick={() => handleNav("/dashboard")}
        >
          <FaChartLine style={{ fontSize: "14px" }} />
          <span>Dashboard</span>
        </button>

        <button
          className={`nav-item-btn ${isInterviewActive ? "active" : ""}`}
          onClick={() => handleNav("/interview")}
        >
          <FaTerminal style={{ fontSize: "14px" }} />
          <span>Interview</span>
        </button>

        <button
          className={`nav-item-btn ${location.pathname === "/history" ? "active" : ""}`}
          onClick={() => handleNav("/history")}
        >
          <FaHistory style={{ fontSize: "14px" }} />
          <span>History</span>
        </button>

        <button
          className={`nav-item-btn ${location.pathname === "/resume" ? "active" : ""}`}
          onClick={() => handleNav("/resume")}
        >
          <FaFileAlt style={{ fontSize: "14px" }} />
          <span>Resume Analyzer</span>
        </button>
      </div>

      {/* Right Controls: Profile & Mobile Toggle */}
      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <div className="nav-profile-menu" ref={menuRef}>
          <div
            className="nav-profile-trigger"
            onClick={() => setOpen(!open)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && setOpen(!open)}
          >
            {user?.profileImage ? (
              <img
                className="nav-avatar-img"
                src={`${SERVER_URL}/uploads/profile/${user.profileImage}`}
                alt="Profile"
              />
            ) : (
              <div className="nav-avatar-placeholder">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </div>
            )}
            <span className="nav-profile-name">{user?.name || "Candidate"}</span>
            <FaChevronDown
              style={{
                fontSize: "11px",
                color: "var(--text-dim)",
                transform: open ? "rotate(180deg)" : "none",
                transition: "transform 0.2s ease",
              }}
            />
          </div>

          {open && (
            <div className="nav-dropdown-modern">
              <div className="nav-dropdown-header">
                <div className="nav-dropdown-header-name">{user?.name || "User"}</div>
                <div className="nav-dropdown-header-email">{user?.email || "candidate@prepai.dev"}</div>
              </div>

              <button
                className="nav-dropdown-item"
                onClick={() => {
                  setOpen(false);
                  navigate("/profile");
                }}
              >
                <FaUserCircle style={{ fontSize: "15px" }} />
                <span>My Profile</span>
              </button>

              <button
                className="nav-dropdown-item danger"
                onClick={() => {
                  setOpen(false);
                  logout();
                }}
              >
                <FaSignOutAlt style={{ fontSize: "15px" }} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          className="mobile-nav-toggle"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label={mobileMenu ? "Close Navigation Menu" : "Open Navigation Menu"}
        >
          {mobileMenu ? <FaTimes /> : <FaBars />}
        </button>
      </div>
    </nav>

    {/* Mobile Drawer Backdrop (rendered outside navbar-modern to escape backdrop-filter containing block) */}
    {mobileMenu && (
      <div
        className="mobile-drawer-backdrop"
        onClick={() => setMobileMenu(false)}
        aria-hidden="true"
      />
    )}

    {/* Mobile Off-Canvas Drawer */}
    <aside
      className={`mobile-drawer ${mobileMenu ? "open" : ""}`}
      aria-label="Mobile Navigation"
    >
      <div className="mobile-drawer-header">
        <div className="nav-brand" onClick={() => handleNav("/dashboard")}>
          <div className="nav-brand-icon">
            <FaBrain />
          </div>
          <span className="nav-brand-title">PrepAI</span>
        </div>
        <button
          className="mobile-drawer-close-btn"
          onClick={() => setMobileMenu(false)}
          aria-label="Close Navigation Menu"
        >
          <FaTimes />
        </button>
      </div>

      <div className="mobile-drawer-links">
        <button
          className={`nav-item-btn ${location.pathname === "/dashboard" ? "active" : ""}`}
          onClick={() => handleNav("/dashboard")}
        >
          <FaChartLine style={{ fontSize: "16px" }} />
          <span>Dashboard</span>
        </button>

        <button
          className={`nav-item-btn ${isInterviewActive ? "active" : ""}`}
          onClick={() => handleNav("/interview")}
        >
          <FaTerminal style={{ fontSize: "16px" }} />
          <span>Interview</span>
        </button>

        <button
          className={`nav-item-btn ${location.pathname === "/history" ? "active" : ""}`}
          onClick={() => handleNav("/history")}
        >
          <FaHistory style={{ fontSize: "16px" }} />
          <span>History</span>
        </button>

        <button
          className={`nav-item-btn ${location.pathname === "/resume" ? "active" : ""}`}
          onClick={() => handleNav("/resume")}
        >
          <FaFileAlt style={{ fontSize: "16px" }} />
          <span>Resume Analyzer</span>
        </button>

        <button
          className={`nav-item-btn ${location.pathname === "/profile" ? "active" : ""}`}
          onClick={() => handleNav("/profile")}
        >
          <FaUserCircle style={{ fontSize: "16px" }} />
          <span>Profile</span>
        </button>
      </div>

      <div className="mobile-drawer-footer">
        <button
          className="nav-item-btn danger"
          onClick={logout}
        >
          <FaSignOutAlt style={{ fontSize: "16px" }} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  </>
);
}

export default Navbar;