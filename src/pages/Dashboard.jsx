import { useCallback, useEffect, useState } from "react";
import API, { getApiErrorMessage } from "../api/axios";
import { useAuth } from "../context/useAuth";
import {
  FaClipboardList,
  FaChartLine,
  FaCode,
  FaComments,
} from "react-icons/fa";

import Navbar from "../components/Navbar";
import WelcomeCard from "../components/WelcomeCard";
import PerformanceChart from "../components/PerformanceChart";
import RecentInterviews from "../components/RecentInterview";
import SkillProgress from "../components/skillprogress";
import WeeklyActivity from "../components/WeeklyActivity";
import InterviewStreak from "../components/InterviewStreak";
import Achievements from "../components/Achievements";
import Skeleton from "../components/ui/Skeleton";
import Button from "../components/ui/Button";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [recentInterviews, setRecentInterviews] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [skillProgress, setSkillProgress] = useState([]);
  const [weeklyActivity, setWeeklyActivity] = useState([]);
  const { updateUser } = useAuth();

  const [stats, setStats] = useState({
    totalInterviews: 0,
    averageScore: 0,
    averageTechnicalScore: 0,
    averageCommunicationScore: 0,
    bestScore: 0,
    latestScore: 0,
    streak: 0,
  });

  const loadDashboard = useCallback(() => {
    let ignore = false;

    API.get("/dashboard")
      .then((res) => {
        if (!ignore && res.data?.success) {
          setUser(res.data.user);
          if (res.data.user) {
            updateUser(res.data.user);
          }
          setStats(res.data.analytics || {
            totalInterviews: 0,
            averageScore: 0,
            averageTechnicalScore: 0,
            averageCommunicationScore: 0,
            bestScore: 0,
            latestScore: 0,
            streak: 0,
          });
          setRecentInterviews(res.data.recentInterviews || []);
          setChartData(res.data.chartData || []);
          setSkillProgress(res.data.skillProgress || []);
          setWeeklyActivity(res.data.weeklyActivity || []);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(
            getApiErrorMessage(err, "Unable to load dashboard analytics.")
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
  }, [updateUser]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    loadDashboard();
  };

  useEffect(() => {
    return loadDashboard();
  }, [loadDashboard]);

  if (loading && !user) {
    return (
      <>
        <Navbar />
        <div className="dashboard-page-container">
          <Skeleton height="180px" borderRadius="var(--radius-xl)" style={{ marginBottom: "28px" }} />
          <div className="kpi-grid">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} height="104px" borderRadius="var(--radius-lg)" />
            ))}
          </div>
          <div className="dashboard-layout-grid">
            <div className="dashboard-main-col">
              <Skeleton height="360px" borderRadius="var(--radius-xl)" />
              <Skeleton height="280px" borderRadius="var(--radius-xl)" />
            </div>
            <div className="dashboard-side-col">
              <Skeleton height="90px" borderRadius="var(--radius-xl)" />
              <Skeleton height="180px" borderRadius="var(--radius-xl)" />
              <Skeleton height="220px" borderRadius="var(--radius-xl)" />
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error && !user) {
    return (
      <>
        <Navbar />
        <main className="dashboard-page-container animate-fade-in">
          <div className="dash-card" style={{ textAlign: "center", padding: "48px 24px" }}>
            <p style={{ color: "var(--danger)", marginBottom: "16px", fontSize: "15px" }}>
              {error}
            </p>
            <Button variant="primary" onClick={handleRetry}>
              Retry
            </Button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="dashboard-page-container animate-fade-in">
        {user && <WelcomeCard user={user} />}

        {/* KPI Stats Grid */}
        <div className="kpi-grid">
          <div className="kpi-card">
            <div>
              <div className="kpi-label">Total Interviews</div>
              <div className="kpi-value">{stats.totalInterviews}</div>
              <div className="kpi-subtext">Completed sessions</div>
            </div>
            <div
              className="kpi-icon-wrapper"
              style={{
                background: "rgba(59, 130, 246, 0.15)",
                color: "#60a5fa",
              }}
            >
              <FaClipboardList />
            </div>
          </div>

          <div className="kpi-card">
            <div>
              <div className="kpi-label">Average Score</div>
              <div className="kpi-value">{stats.averageScore}%</div>
              <div className="kpi-subtext">Overall benchmark</div>
            </div>
            <div
              className="kpi-icon-wrapper"
              style={{
                background: "rgba(16, 185, 129, 0.15)",
                color: "#34d399",
              }}
            >
              <FaChartLine />
            </div>
          </div>

          <div className="kpi-card">
            <div>
              <div className="kpi-label">Technical Mastery</div>
              <div className="kpi-value">
                {stats.averageTechnicalScore || stats.bestScore || 0}%
              </div>
              <div className="kpi-subtext">Coding &amp; architecture</div>
            </div>
            <div
              className="kpi-icon-wrapper"
              style={{
                background: "rgba(139, 92, 246, 0.15)",
                color: "#a78bfa",
              }}
            >
              <FaCode />
            </div>
          </div>

          <div className="kpi-card">
            <div>
              <div className="kpi-label">Communication Score</div>
              <div className="kpi-value">
                {stats.averageCommunicationScore || stats.latestScore || 0}%
              </div>
              <div className="kpi-subtext">Articulation &amp; clarity</div>
            </div>
            <div
              className="kpi-icon-wrapper"
              style={{
                background: "rgba(245, 158, 11, 0.15)",
                color: "#fbbf24",
              }}
            >
              <FaComments />
            </div>
          </div>
        </div>

        {/* Two-Column Cockpit Layout */}
        <div className="dashboard-layout-grid">
          {/* Main Visualizations Column */}
          <div className="dashboard-main-col">
            <PerformanceChart data={chartData} />
            <RecentInterviews interviews={recentInterviews} />
          </div>

          {/* Side Progress & Milestones Column */}
          <div className="dashboard-side-col">
            <InterviewStreak streak={stats.streak} />
            <Achievements stats={stats} />
            <SkillProgress skills={skillProgress} />
            <WeeklyActivity activity={weeklyActivity} />
          </div>
        </div>
      </main>
    </>
  );
}

export default Dashboard;