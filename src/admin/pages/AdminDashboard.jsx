import { useEffect, useState } from "react";
import AdminAPI, { getAdminErrorMessage } from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";
import toast, { Toaster } from "react-hot-toast";
import {
  FaUsers,
  FaUserSlash,
  FaUserTie,
  FaFileAlt,
  FaAward,
  FaChartLine,
  FaShieldAlt,
  FaArrowRight,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import DashboardChart from "../components/DashboardChart";
import RecentActivity from "../components/recentActivity";
import QuickActions from "../components/QuickActions";
import Skeleton from "../../components/ui/Skeleton";
import Button from "../../components/ui/Button";

const chartData = [
  { month: "Jan", users: 15, interviews: 8 },
  { month: "Feb", users: 28, interviews: 18 },
  { month: "Mar", users: 40, interviews: 30 },
  { month: "Apr", users: 52, interviews: 42 },
  { month: "May", users: 70, interviews: 60 },
  { month: "Jun", users: 90, interviews: 78 },
];

function AdminDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    totalUsers: 0,
    blockedUsers: 0,
    totalInterviews: 0,
    totalResumes: 0,
  });
  const admin = (() => {
    try {
      return JSON.parse(localStorage.getItem("admin") || "{}");
    } catch {
      return {};
    }
  })();

  useEffect(() => {
    let ignore = false;

    AdminAPI.get("/admin/dashboard")
      .then((res) => {
        if (!ignore && res.data) {
          setData(res.data);
        }
      })
      .catch((err) => {
        if (!ignore && !err?.isAuthRedirect) {
          toast.error(
            getAdminErrorMessage(err, "Failed to load admin dashboard metrics.")
          );
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <AdminLayout>
      <Toaster position="top-right" />
      <div className="admin-hero">
        <div className="hero-left">
          <span className="hero-badge">
            <FaShieldAlt style={{ fontSize: "11px" }} /> Executive Command Center
          </span>

          <h1>
            Welcome back, {admin.name || "Administrator"}
          </h1>

          <p>
            Manage candidate access, review AI interview telemetry, and oversee platform performance from one centralized control plane.
          </p>

          <div className="hero-buttons">
            <Button
              variant="primary"
              size="md"
              onClick={() => navigate("/admin/users")}
              iconRight={FaArrowRight}
            >
              Manage Users
            </Button>

            <Button
              variant="secondary"
              size="md"
              onClick={() => navigate("/admin/analytics")}
              iconLeft={FaChartLine}
            >
              Analytics
            </Button>
          </div>
        </div>

        <div className="hero-right">
          <div className="admin-avatar">
            <FaShieldAlt style={{ color: "#a78bfa" }} />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="stats-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="stat-card" style={{ padding: "20px" }}>
              <Skeleton width="56px" height="56px" borderRadius="var(--radius-lg)" />
              <div style={{ flex: 1 }}>
                <Skeleton width="50%" height="28px" style={{ marginBottom: "8px" }} />
                <Skeleton width="70%" height="16px" style={{ marginBottom: "4px" }} />
                <Skeleton width="40%" height="12px" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="stats-grid">
          <div className="stat-card blue" onClick={() => navigate("/admin/users")}>
            <div className="stat-icon">
              <FaUsers />
            </div>
            <div className="stat-info">
              <h2>{data.totalUsers}</h2>
              <h4>Total Users</h4>
              <p>Registered candidate profiles</p>
            </div>
          </div>

          <div className="stat-card red" onClick={() => navigate("/admin/users")}>
            <div className="stat-icon">
              <FaUserSlash />
            </div>
            <div className="stat-info">
              <h2>{data.blockedUsers}</h2>
              <h4>Blocked Users</h4>
              <p>Restricted candidate accounts</p>
            </div>
          </div>

          <div className="stat-card purple" onClick={() => navigate("/admin/interviews")}>
            <div className="stat-icon">
              <FaUserTie />
            </div>
            <div className="stat-info">
              <h2>{data.totalInterviews}</h2>
              <h4>Interviews</h4>
              <p>Evaluated mock sessions</p>
            </div>
          </div>

          <div className="stat-card green" onClick={() => navigate("/admin/resumes")}>
            <div className="stat-icon">
              <FaFileAlt />
            </div>
            <div className="stat-info">
              <h2>{data.totalResumes}</h2>
              <h4>Resume Reports</h4>
              <p>ATS parsed documents</p>
            </div>
          </div>

          <div className="stat-card orange" onClick={() => navigate("/admin/analytics")}>
            <div className="stat-icon">
              <FaAward />
            </div>
            <div className="stat-info">
              <h2>84%</h2>
              <h4>Average Score</h4>
              <p>Mock interview performance</p>
            </div>
          </div>

          <div className="stat-card cyan" onClick={() => navigate("/admin/analytics")}>
            <div className="stat-icon">
              <FaChartLine />
            </div>
            <div className="stat-info">
              <h2>88%</h2>
              <h4>ATS Score</h4>
              <p>Average resume match rate</p>
            </div>
          </div>
        </div>
      )}

      <DashboardChart data={chartData} />

      <div className="dashboard-bottom">
        <RecentActivity />
        <QuickActions />
      </div>
    </AdminLayout>
  );
}

export default AdminDashboard;