import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../api/axios";
import {
  FaUserCircle,
  FaSignOutAlt,
  FaBars,
  FaTimes
} from "react-icons/fa";

function Navbar() {
  const navigate = useNavigate();
  const BASE_URL = "https://ai-interview-platform-backend-q91i.onrender.com";
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const menuRef = useRef();

  useEffect(() => {
    loadUser();

    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("click", close);

    return () => document.removeEventListener("click", close);
  }, []);

  const loadUser = async () => {
    try {
      const res = await API.get("/dashboard");
      setUser(res.data.user);
    } catch (err) {
      console.log(err);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <nav className="navbar">

      <div
        className="logo"
        onClick={() => navigate("/dashboard")}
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
          onClick={() => navigate("/dashboard")}
        >
          Dashboard
        </button>

        <button
          className={
            location.pathname === "/history"
              ? "active"
              : ""
          }
          onClick={() => navigate("/history")}
        >
          History
        </button>
        <button
    className={
      location.pathname === "/resume"
        ? "active"
        : ""
    }
    onClick={() => navigate("/resume")}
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
  src={`${BASE_URL}/uploads/profile/${user.profileImage}`}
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