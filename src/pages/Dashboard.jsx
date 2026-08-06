import { useEffect, useState } from "react";
import API from "../api/axios";
import {
  FaClipboardList,
  FaChartLine,
  FaTrophy,
  FaBolt,
} from "react-icons/fa";

import Navbar from "../components/Navbar";
import WelcomeCard from "../components/WelcomeCard";
import PerformanceChart from "../components/PerformanceChart";
import RecentInterviews from "../components/RecentInterview";
import SkillProgress from "../components/skillprogress";
import WeeklyActivity from "../components/WeeklyActivity";
import InterviewStreak from "../components/InterviewStreak";
import Achievements from "../components/Achievements";
import "../App.css";

function Dashboard() {
  const [user, setUser] = useState(null);

  const [recentInterviews, setRecentInterviews] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [skillProgress, setSkillProgress] = useState([]);
  const [weeklyActivity, setWeeklyActivity] = useState([]);

  const [stats, setStats] = useState({
    totalInterviews: 0,
    averageScore: 0,
    bestScore: 0,
    latestScore: 0,
    streak: 0,
  });

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await API.get("/dashboard");
       console.log("Dashboard Response:", res.data);


      if (res.data.success) {
        setUser(res.data.user);
        setStats(res.data.analytics);
        setRecentInterviews(res.data.recentInterviews || []);
        setChartData(res.data.chartData || []);
        setSkillProgress(res.data.skillProgress || []);
        setWeeklyActivity(res.data.weeklyActivity || []);
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <>
      <Navbar />

      {user && <WelcomeCard user={user} />}

      <div className="dashboard-container">

        <div className="stats-grid">

          <div className="stat-card total-card">
            <div className="stat-icon">
              <FaClipboardList />
            </div>

            <div>
              <h2>{stats.totalInterviews}</h2>
              <p>Total Interviews</p>
              <span>Completed</span>
            </div>
          </div>

          <div className="stat-card average-card">
            <div className="stat-icon">
              <FaChartLine />
            </div>

            <div>
              <h2>{stats.averageScore}%</h2>
              <p>Average Score</p>
              <span>Overall Performance</span>
            </div>
          </div>

          <div className="stat-card best-card">
            <div className="stat-icon">
              <FaTrophy />
            </div>

            <div>
              <h2>{stats.bestScore}%</h2>
              <p>Best Score</p>
              <span>Highest Achievement</span>
            </div>
          </div>

          <div className="stat-card latest-card">
            <div className="stat-icon">
              <FaBolt />
            </div>

            <div>
              <h2>{stats.latestScore}%</h2>
              <p>Latest Score</p>
              <span>Most Recent Interview</span>
            </div>
          </div>

        </div>

        <PerformanceChart data={chartData} />
        <InterviewStreak streak={stats.streak} />

        <Achievements stats={stats} />

        <SkillProgress skills={skillProgress} />

        <WeeklyActivity activity={weeklyActivity} />

        <RecentInterviews interviews={recentInterviews} />

      </div>
    </>
  );
}

export default Dashboard;