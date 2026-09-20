import { useEffect, useState } from "react";
import AdminAPI from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";
import {
  FaUsers,
  FaUserSlash,
  FaUserTie,
  FaFileAlt,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import DashboardChart from "../components/DashboardChart";
import RecentActivity from "../components/recentActivity";
import QuickActions from "../components/QuickActions";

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
        if (!ignore) {
          console.error("Admin Dashboard Fetch Error:", err.message);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <AdminLayout>
      <div className="admin-hero">
        <div className="hero-left">
          <span className="hero-badge">
            🚀 AI Interview Platform
          </span>

          <h1>
            Welcome Back, {admin.name || "Admin"} 👋
          </h1>

          <p>
            Manage users, interviews, resume reports and
            platform analytics from one powerful dashboard.
          </p>

          <div className="hero-buttons">
            <button
              className="hero-btn primary"
              onClick={() => navigate("/admin/users")}
            >
              View Users
            </button>

            <button
              className="hero-btn secondary"
              onClick={() => navigate("/admin/analytics")}
            >
              Analytics
            </button>
          </div>
        </div>

        <div className="hero-right">
          <div className="admin-avatar">
            👨‍💼
          </div>
        </div>
      </div>

      <div className="stats-grid">

  <div className="stat-card blue">
    <div className="stat-icon">
      <FaUsers />
    </div>

    <div className="stat-info">
      <h2>{data.totalUsers}</h2>
      <h4>Total Users</h4>
      <p>Registered Users</p>
    </div>
  </div>

  <div className="stat-card red">
    <div className="stat-icon">
      <FaUserSlash />
    </div>

    <div className="stat-info">
      <h2>{data.blockedUsers}</h2>
      <h4>Blocked Users</h4>
      <p>Restricted Accounts</p>
    </div>
  </div>

  <div className="stat-card purple">
    <div className="stat-icon">
      <FaUserTie />
    </div>

    <div className="stat-info">
      <h2>{data.totalInterviews}</h2>
      <h4>Interviews</h4>
      <p>Completed Interviews</p>
    </div>
  </div>

  <div className="stat-card green">
    <div className="stat-icon">
      <FaFileAlt />
    </div>

    <div className="stat-info">
      <h2>{data.totalResumes}</h2>
      <h4>Resume Reports</h4>
      <p>AI Analysis Reports</p>
    </div>
  </div>

  <div className="stat-card orange">
    <div className="stat-icon">
      ⭐
    </div>

    <div className="stat-info">
      <h2>84%</h2>
      <h4>Average Score</h4>
      <p>Interview Performance</p>
    </div>
  </div>

  <div className="stat-card cyan">
    <div className="stat-icon">
      📈
    </div>

    <div className="stat-info">
      <h2>88%</h2>
      <h4>ATS Score</h4>
      <p>Resume Quality</p>
    </div>
  </div>

</div>
 <DashboardChart
  data={chartData}
/>
<div className="dashboard-bottom">

  <RecentActivity />

  <QuickActions />
</div>
    </AdminLayout>
  );
}

export default AdminDashboard;