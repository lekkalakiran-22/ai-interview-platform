import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AdminAPI from "../../api/adminAxios";
import toast, { Toaster } from "react-hot-toast";
import { FaShieldAlt, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaArrowRight, FaArrowLeft } from "react-icons/fa";
import Button from "../../components/ui/Button";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const res = await AdminAPI.post("/admin/login", {
        email: email.trim(),
        password,
      });

      if (res.data.success) {
        localStorage.setItem("adminToken", res.data.token);
        localStorage.setItem("admin", JSON.stringify(res.data.admin));

        toast.success("Admin access granted! Redirecting...");
        setTimeout(() => {
          navigate("/admin/dashboard");
        }, 800);
      }
    } catch (err) {
      console.error("Admin Login Error:", err.message);
      toast.error(
        err.response?.data?.message || "Admin Login Failed. Check credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toaster position="top-right" />
      <div className="auth-page-wrapper" style={{
        background: "radial-gradient(circle at 50% 10%, rgba(139, 92, 246, 0.15) 0%, rgba(9, 13, 22, 1) 75%)"
      }}>
        <div className="auth-card-modern animate-fade-in" style={{
          borderColor: "rgba(139, 92, 246, 0.2)",
          boxShadow: "var(--shadow-xl), 0 0 50px rgba(139, 92, 246, 0.12)"
        }}>
          <div className="auth-header">
            <div className="auth-logo-badge" style={{
              background: "linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)",
              boxShadow: "0 4px 20px rgba(139, 92, 246, 0.4)"
            }}>
              <FaShieldAlt />
            </div>
            <h1>Admin Portal</h1>
            <p>Platform management &amp; governance</p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="auth-input-group">
              <label htmlFor="admin-email">Admin Email</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon-left">
                  <FaEnvelope />
                </span>
                <input
                  id="admin-email"
                  type="email"
                  placeholder="admin@platform.internal"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  className="ui-input auth-input-with-left-icon"
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label htmlFor="admin-password">Password</label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon-left">
                  <FaLock />
                </span>
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Admin security key"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
              style={{
                width: "100%",
                marginTop: "10px",
                background: "linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)",
                boxShadow: "0 2px 12px rgba(139, 92, 246, 0.3)"
              }}
              iconRight={FaArrowRight}
            >
              Authenticate
            </Button>

            <div className="auth-footer">
              <p>
                <Link to="/" style={{ color: "var(--text-muted)", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <FaArrowLeft style={{ fontSize: "12px" }} /> Back to Candidate Portal
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default AdminLogin;