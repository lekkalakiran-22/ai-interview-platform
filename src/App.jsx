import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Interview from "./pages/Interview";
import InterviewSession from "./pages/InterviewSession";
import Result from "./pages/Result";
import History from "./pages/History";
import { InterviewProvider } from "./context/InterviewContext";
import ProtectedRoute from "./components/ProtectedRoute";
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
        <Route path="/admin/dashboard" element={<AdminDashboard />} />      
        <Route
  path="/admin/users"
  element={<Users />}
/>
<Route
  path="/admin/interviews"
  element={<Interviews />}
/>
<Route
  path="/admin/resumes"
  element={<ResumeReports />}
/>
<Route
  path="/admin/interviews/:id"
  element={<InterviewDetails />}
/>
<Route
  path="/admin/resumes/:id"
  element={<ResumeDetails />}
/>
<Route
  path="/admin/analytics"
  element={<Analytics />}
/>

<Route
  path="/admin/profile"
  element={<AdminProfile />}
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