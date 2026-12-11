import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import API, { getApiErrorMessage } from "../api/axios";
import { useAuth } from "../context/useAuth";
import toast, { Toaster } from "react-hot-toast";
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaArrowRight, FaBrain, FaShieldAlt, FaRocket } from "react-icons/fa";
import Button from "../components/ui/Button";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const navigate = useNavigate();
  const { isAuthenticated, isCheckingAuth, loginWithSession } = useAuth();

  if (!isCheckingAuth && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const isBusy = loading || demoLoading;

  const handleChange = (e) => {
    if (formError) setFormError("");
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isBusy) return;

    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!email || !EMAIL_REGEX.test(email)) {
      const msg = "Please enter a valid email address.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    if (!password) {
      const msg = "Please enter your password.";
      setFormError(msg);
      toast.error(msg);
      return;
    }

    try {
      setLoading(true);
      setFormError("");
      const { data } = await API.post("/auth/login", { email, password });

      if (!data?.token || !data?.user) {
        throw new Error("Invalid authentication response from server.");
      }

      loginWithSession(data.token, data.user);
      toast.success("Login Successful!");
      navigate("/dashboard", { replace: true });
    } catch (error) {
      const msg = getApiErrorMessage(error, "Sign in failed. Please try again.");
      setFormError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    if (isBusy) return;

    try {
      setDemoLoading(true);
      setFormError("");
      const { data } = await API.post("/auth/demo");

      if (!data?.token || !data?.user) {
        throw new Error("Invalid demo session response from server.");
      }

      loginWithSession(data.token, data.user);
      toast.success("Demo session started!");
      navigate("/dashboard", { replace: true });
    } catch (error) {
      const msg = getApiErrorMessage(
        error,
        "Unable to start demo session. Please try again."
      );
      setFormError(msg);
      toast.error(msg);
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <>
      <Toaster position="top-right" />

      <div className="auth-page-wrapper">
        <div className="auth-card-modern animate-fade-in">
          <div className="auth-header">
            <div className="auth-logo-badge">
              <FaBrain />
            </div>
            <h1>Welcome Back</h1>
            <p>Sign in to your AI interview preparation cockpit</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="auth-input-group">
              <label htmlFor="email">Email Address</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon-left">
                  <FaEnvelope />
                </span>
                <input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={isBusy}
                  className="ui-input auth-input-with-left-icon"
                />
              </div>
            </div>

            <div className="auth-input-group">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label htmlFor="password">Password</label>
              </div>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon-left">
                  <FaLock />
                </span>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  disabled={isBusy}
                  className="ui-input auth-input-with-left-icon auth-input-with-right-icon"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="auth-input-icon-right"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                style={{
                  marginTop: "6px",
                  marginBottom: "6px",
                  padding: "10px 12px",
                  borderRadius: "var(--radius-md)",
                  background: "var(--danger-bg)",
                  border: "1px solid var(--danger-border)",
                  color: "#fca5a5",
                  fontSize: "13px",
                  lineHeight: 1.4,
                }}
              >
                {formError}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              disabled={demoLoading}
              style={{ width: "100%", marginTop: "10px" }}
              iconRight={FaArrowRight}
            >
              {loading ? "Signing In..." : "Sign In"}
            </Button>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                margin: "16px 0",
                color: "var(--text-dim)",
                fontSize: "12px",
              }}
            >
              <div style={{ flex: 1, height: "1px", background: "var(--border-subtle)" }} />
              <span>OR</span>
              <div style={{ flex: 1, height: "1px", background: "var(--border-subtle)" }} />
            </div>

            <Button
              type="button"
              variant="outline"
              size="lg"
              loading={demoLoading}
              disabled={loading}
              onClick={handleDemoLogin}
              style={{ width: "100%" }}
              icon={FaRocket}
            >
              {demoLoading ? "Starting Demo Session..." : "Try Demo"}
            </Button>

            <div className="auth-footer">
              <p>
                Don&apos;t have an account?{" "}
                <Link to="/register" style={{ fontWeight: 600 }}>Create an account</Link>
              </p>
              <div className="auth-admin-link">
                <p>
                  Platform Administrator?{" "}
                  <span onClick={() => navigate("/admin/login")}>
                    <FaShieldAlt style={{ verticalAlign: "-1px", marginRight: "4px" }} />
                    Admin Portal
                  </span>
                </p>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default Login;