import { FaBars } from "react-icons/fa";

function AdminNavbar({ setShowSidebar }) {
  const admin = JSON.parse(
    localStorage.getItem("admin")
  );

  return (
    <div className="admin-navbar">

      <button
        className="menu-btn"
        onClick={() => setShowSidebar(true)}
      >
        <FaBars />
      </button>

      <h2>Admin Dashboard</h2>

      <div className="admin-user">
        Welcome, {admin?.name}
      </div>

    </div>
  );
}

export default AdminNavbar;