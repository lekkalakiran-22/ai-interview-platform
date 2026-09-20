import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import toast, { Toaster } from "react-hot-toast";
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaArrowRight, FaBrain, FaShieldAlt } from "react-icons/fa";
import Button from "../components/ui/Button";

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      const { data } = await API.post("/auth/login", formData);

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      toast.success("Login Successful! Redirecting...");

      setTimeout(() => {
        navigate("/dashboard");
      }, 800);
    } catch (error) {
      toast.error(error.response?.data?.message || "Login Failed");
    } finally {
      setLoading(false);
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
                  disabled={loading}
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
                  disabled={loading}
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

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              style={{ width: "100%", marginTop: "10px" }}
              iconRight={FaArrowRight}
            >
              Sign In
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