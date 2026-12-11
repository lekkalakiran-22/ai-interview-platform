import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminProtectedRoute from "./components/AdminProtectedRoute";
import "./Admin.css";

const Register = lazy(() => import("./pages/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Interview = lazy(() => import("./pages/Interview"));
const InterviewSession = lazy(() => import("./pages/InterviewSession"));
const Result = lazy(() => import("./pages/Result"));
const History = lazy(() => import("./pages/History"));
const Profile = lazy(() => import("./pages/Profile"));
const ResumeAnalyzer = lazy(() => import("./pages/ResumeAnalyzer"));

const AdminLogin = lazy(() => import("./admin/pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./admin/pages/AdminDashboard"));
const Users = lazy(() => import("./admin/pages/Users"));
const Interviews = lazy(() => import("./admin/pages/Interviews"));
const InterviewDetails = lazy(() => import("./admin/pages/InterviewDetails"));
const ResumeReports = lazy(() => import("./admin/pages/ResumeReports"));
const Analytics = lazy(() => import("./admin/pages/Analytics"));
const AdminProfile = lazy(() => import("./admin/pages/AdminProfile"));
const ResumeDetails = lazy(() => import("./admin/pages/ResumeDetails"));

function PageLoader() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "14px",
        background: "var(--bg-base)",
        color: "var(--text-muted)",
        fontFamily: "var(--sans)",
      }}
    >
      <div
        style={{
          width: "34px",
          height: "34px",
          border: "3px solid rgba(99, 102, 241, 0.25)",
          borderTopColor: "var(--primary)",
          borderRadius: "50%",
          animation: "spin 0.8s linear infinite",
        }}
      />
      <span style={{ fontSize: "14px", fontWeight: 500 }}>Loading page...</span>
    </div>
  );
}

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin/dashboard"
          element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <AdminProtectedRoute>
              <Users />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/admin/interviews"
          element={
            <AdminProtectedRoute>
              <Interviews />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/admin/resumes"
          element={
            <AdminProtectedRoute>
              <ResumeReports />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/admin/interviews/:id"
          element={
            <AdminProtectedRoute>
              <InterviewDetails />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/admin/resumes/:id"
          element={
            <AdminProtectedRoute>
              <ResumeDetails />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <AdminProtectedRoute>
              <Analytics />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/admin/profile"
          element={
            <AdminProtectedRoute>
              <AdminProfile />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/interview"
          element={
            <ProtectedRoute>
              <Interview />
            </ProtectedRoute>
          }
        />
        <Route
          path="/resume"
          element={
            <ProtectedRoute>
              <ResumeAnalyzer />
            </ProtectedRoute>
          }
        />
        <Route
          path="/interview-session"
          element={
            <ProtectedRoute>
              <InterviewSession />
            </ProtectedRoute>
          }
        />
        <Route
          path="/result"
          element={
            <ProtectedRoute>
              <Result />
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <History />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Suspense>
  );
}

export default App;