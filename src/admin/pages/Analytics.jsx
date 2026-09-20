import { useEffect, useState } from "react";
import AdminAPI from "../../api/adminAxios";
import AdminLayout from "../components/AdminLayout";
import {
  FaUsers,
  FaUserSlash,
  FaUserTie,
  FaFileAlt,
  FaChartLine,
  FaAward,
} from "react-icons/fa";

function Analytics() {
  const [data, setData] = useState({
    totalUsers: 0,
    blockedUsers: 0,
    totalInterviews: 0,
    totalResumes: 0,
    averageInterviewScore: 0,
    averageATSScore: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    AdminAPI.get("/admin/analytics")
      .then((res) => {
        if (!ignore && res.data) {
          setData(res.data);
        }
      })
      .catch((err) => {
        if (!ignore) {
          console.error("Fetch Analytics Error:", err.message);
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
      <h1 className="dashboard-title">Platform Analytics</h1>
      {loading ? (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "#94a3b8" }}>
          <div style={{ display: "inline-block", width: "36px", height: "36px", border: "3px solid #334155", borderTopColor: "#3b82f6", borderRadius: "50%", animation: "spin 1s linear infinite", marginBottom: "16px" }}></div>
          <p>Loading analytics...</p>
        </div>
      ) : (

      <div className="stats-grid">

        <div className="stat-card blue">
          <div className="stat-icon">
            <FaUsers />
          </div>
          <div className="stat-info">
            <h2>{data.totalUsers}</h2>
            <h4>Total Users</h4>
          </div>
        </div>

        <div className="stat-card red">
          <div className="stat-icon">
            <FaUserSlash />
          </div>
          <div className="stat-info">
            <h2>{data.blockedUsers}</h2>
            <h4>Blocked Users</h4>
          </div>
        </div>

        <div className="stat-card purple">
          <div className="stat-icon">
            <FaUserTie />
          </div>
          <div className="stat-info">
            <h2>{data.totalInterviews}</h2>
            <h4>Interviews</h4>
          </div>
        </div>

        <div className="stat-card green">
          <div className="stat-icon">
            <FaFileAlt />
          </div>
          <div className="stat-info">
            <h2>{data.totalResumes}</h2>
            <h4>Resume Reports</h4>
          </div>
        </div>

        <div className="stat-card orange">
          <div className="stat-icon">
            <FaAward />
          </div>
          <div className="stat-info">
            <h2>{data.averageInterviewScore}%</h2>
            <h4>Average Interview</h4>
          </div>
        </div>

        <div className="stat-card cyan">
          <div className="stat-icon">
            <FaChartLine />
          </div>
          <div className="stat-info">
            <h2>{data.averageATSScore}%</h2>
            <h4>Average ATS</h4>
          </div>
        </div>

      </div>
      )}
    </AdminLayout>
  );
}

export default Analytics;