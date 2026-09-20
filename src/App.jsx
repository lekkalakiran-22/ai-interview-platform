import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Interview from "./pages/Interview";
import InterviewSession from "./pages/InterviewSession";
import Result from "./pages/Result";
import History from "./pages/History";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminProtectedRoute from "./components/AdminProtectedRoute";
import Profile from "./pages/Profile";
import ResumeAnalyzer from "./pages/ResumeAnalyzer";
import AdminLogin from "./admin/pages/AdminLogin";
import AdminDashboard from "./admin/pages/AdminDashboard";
import Users from "./admin/pages/Users";
import Interviews from "./admin/pages/Interviews";
import InterviewDetails from "./admin/pages/InterviewDetails";
import ResumeReports from "./admin/pages/ResumeReports";
import Analytics from "./admin/pages/Analytics";
import AdminProfile from "./admin/pages/AdminProfile";
import ResumeDetails from "./admin/pages/ResumeDetails";
import "./App.css";
import "./Admin.css";

function App() {
  return (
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
  );
}

export default App;