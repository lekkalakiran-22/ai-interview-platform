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
        ></div>
      )}

      <div
        className={`admin-sidebar ${
          showSidebar ? "show" : ""
        }`}
      >
        <button
          className="close-sidebar"
          onClick={() => setShowSidebar(false)}
        >
          <FaTimes />
        </button>

        <h2 className="admin-logo">
          🤖 AI Admin
        </h2>

        <NavLink
          to="/admin/dashboard"
          onClick={closeSidebar}
        >
          <FaTachometerAlt />
          Dashboard
        </NavLink>

        <NavLink
          to="/admin/users"
          onClick={closeSidebar}
        >
          <FaUsers />
          Users
        </NavLink>

        <NavLink
          to="/admin/interviews"
          onClick={closeSidebar}
        >
          <FaUserTie />
          Interviews
        </NavLink>

        <NavLink
          to="/admin/resumes"
          onClick={closeSidebar}
        >
          <FaFileAlt />
          Resume Reports
        </NavLink>

        <NavLink
          to="/admin/analytics"
          onClick={closeSidebar}
        >
          <FaChartBar />
          Analytics
        </NavLink>

        <NavLink
          to="/admin/profile"
          onClick={closeSidebar}
        >
          <FaUserCircle />
          Profile
        </NavLink>

        <button
          onClick={logout}
        >
          <FaSignOutAlt />
          Logout
        </button>
      </div>
    </>
  );
}

export default AdminSidebar;