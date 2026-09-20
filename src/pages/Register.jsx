import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import toast, { Toaster } from "react-hot-toast";
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaArrowRight, FaBrain } from "react-icons/fa";
import Button from "../components/ui/Button";

function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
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

  // Password strength calculation
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: "", color: "" };
    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    switch (score) {
      case 1:
        return { score: 1, label: "Weak", color: "var(--danger)" };
      case 2:
        return { score: 2, label: "Fair", color: "var(--warning)" };
      case 3:
        return { score: 3, label: "Good", color: "var(--secondary)" };
      case 4:
        return { score: 4, label: "Strong", color: "var(--success)" };
      default:
        return { score: 0, label: "", color: "" };
    }
  };

  const strength = getPasswordStrength(formData.password);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    try {
      setLoading(true);
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      };

      const { data } = await API.post("/auth/register", payload);

      localStorage.setItem("token", data.token);
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      toast.success("Registration Successful! Redirecting...");

      setTimeout(() => {
        navigate("/dashboard");
      }, 800);
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration Failed");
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
            <h1>Create Account</h1>
            <p>Start mastering technical interviews with AI</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="auth-input-group">
              <label htmlFor="name">Full Name</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon-left">
                  <FaUser />
                </span>
                <input
                  id="name"
                  type="text"
                  placeholder="Alex Rivera"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  className="ui-input auth-input-with-left-icon"
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label htmlFor="reg-email">Email Address</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon-left">
                  <FaEnvelope />
                </span>
                <input
                  id="reg-email"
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
              <label htmlFor="reg-password">Password</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon-left">
                  <FaLock />
                </span>
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 6 characters"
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

              {formData.password && (
                <div className="strength-meter-wrapper">
                  <div className="strength-meter-bars">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className="strength-bar"
                        style={{
                          backgroundColor:
                            strength.score >= level ? strength.color : "rgba(255, 255, 255, 0.08)",
                        }}
                      />
                    ))}
                  </div>
                  <span className="strength-label" style={{ color: strength.color }}>
                    {strength.label}
                  </span>
                </div>
              )}
            </div>

            <div className="auth-input-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon-left">
                  <FaLock />
                </span>
                <input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  className="ui-input auth-input-with-left-icon"
                />
              </div>
              {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                <span style={{ fontSize: "12px", color: "var(--danger)", marginTop: "4px" }}>
                  Passwords do not match
                </span>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              style={{ width: "100%", marginTop: "10px" }}
              iconRight={FaArrowRight}
            >
              Create Account
            </Button>

            <div className="auth-footer">
              <p>
                Already have an account?{" "}
                <Link to="/" style={{ fontWeight: 600 }}>Sign in</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default Register;