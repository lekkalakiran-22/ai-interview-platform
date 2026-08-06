import { useState } from "react";
import AdminSidebar from "./AdminSidebar";
import AdminNavbar from "./AdminNavbar";

function AdminLayout({ children }) {
  const [showSidebar, setShowSidebar] = useState(false);

  return (
    <div className="admin-layout">
      <AdminSidebar
        showSidebar={showSidebar}
        setShowSidebar={setShowSidebar}
      />

      <div className="admin-main">
        <AdminNavbar
          setShowSidebar={setShowSidebar}
        />

        <div className="admin-content">
          {children}
        </div>
      </div>
    </div>
  );
}

export default AdminLayout;