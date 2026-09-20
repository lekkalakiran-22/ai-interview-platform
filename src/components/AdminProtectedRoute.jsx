import { Navigate } from "react-router-dom";

function AdminProtectedRoute({ children }) {
  const token = localStorage.getItem("adminToken");
  const adminStr = localStorage.getItem("admin");

  let isValidAdmin = false;
  if (token && adminStr) {
    try {
      const admin = JSON.parse(adminStr);
      if (admin && admin.isAdmin) {
        isValidAdmin = true;
      }
    } catch {
      isValidAdmin = false;
    }
  }

  if (!isValidAdmin) {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

export default AdminProtectedRoute;
