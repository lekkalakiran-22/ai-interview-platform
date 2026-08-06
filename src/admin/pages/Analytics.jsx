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
    users: 0,
    blockedUsers: 0,
    totalInterviews: 0,
    totalResumes: 0,
    averageInterviewScore: 0,
    averageATSScore: 0,
  });

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await AdminAPI.get("/admin/analytics");
      setData(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <AdminLayout>

      <h1 className="dashboard-title">
        Analytics
      </h1>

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

    </AdminLayout>
  );
}

export default Analytics;