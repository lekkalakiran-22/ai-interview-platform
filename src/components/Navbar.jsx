import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API, { SERVER_URL } from "../api/axios";
import {
  FaUserCircle,
  FaSignOutAlt,
  FaBars,
  FaTimes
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

    API.get("/dashboard")
      .then((res) => {
        if (isMounted && res.data?.user) {
          setUser(res.data.user);
        }
      })
      .catch((err) => {
        console.error("Navbar User Load Error:", err.message);
      });

    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("click", close);

    return () => {
      isMounted = false;
      document.removeEventListener("click", close);
    };
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleNav = (path) => {
    navigate(path);
    setMobileMenu(false);
  };

  return (
    <nav className="navbar">

      <div
        className="logo"
        onClick={() => handleNav("/dashboard")}
        style={{ cursor: "pointer" }}
      >
      🤖 AI Interview Platform
      </div>

      <div className={`nav-center ${mobileMenu ? "show" : ""}`}>

        <button
          className={
            location.pathname === "/dashboard"
              ? "active"
              : ""
          }
          onClick={() => handleNav("/dashboard")}
        >
          Dashboard
        </button>

        <button
          className={
            location.pathname === "/interview" || location.pathname === "/interview-session"
              ? "active"
              : ""
          }
          onClick={() => handleNav("/interview")}
        >
          Interview
        </button>

        <button
          className={
            location.pathname === "/history"
              ? "active"
              : ""
          }
          onClick={() => handleNav("/history")}
        >
          History
        </button>

        <button
          className={
            location.pathname === "/resume"
              ? "active"
              : ""
          }
          onClick={() => handleNav("/resume")}
        >
          Resume Analyzer
        </button>

      </div>

      <div className="nav-right">

        <div
          className="profile"
          ref={menuRef}
        >
          <div
            className="profile-info"
            onClick={() => setOpen(!open)}
          >

            {user?.profileImage ? (
             <img
  className="navbar-profile-image"
  src={`${SERVER_URL}/uploads/profile/${user.profileImage}`}
  alt="Profile"
/>
            ) : (
              <div className="avatar">
                {user?.name?.charAt(0)}
              </div>
            )}

            <span>{user?.name}</span>

          </div>

          {open && (
            <div className="dropdown">

              <button
                onClick={() => navigate("/profile")}
              >
                <FaUserCircle />
                Profile
              </button>

              <button
                onClick={logout}
              >
                <FaSignOutAlt />
                Logout
              </button>

            </div>
          )}

        </div>

        <div
          className="mobile-icon"
          onClick={() =>
            setMobileMenu(!mobileMenu)
          }
        >
          {mobileMenu ? <FaTimes /> : <FaBars />}
        </div>

      </div>

    </nav>
  );
}

export default Navbar;  