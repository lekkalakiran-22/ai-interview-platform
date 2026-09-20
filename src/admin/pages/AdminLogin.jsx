import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AdminAPI from "../../api/adminAxios";
import toast, { Toaster } from "react-hot-toast";
import "../../App.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
      <div className="admin-login-page">

      <div className="admin-login-card">

        <h1>Admin Login</h1>

        <p>
          Login to manage AI Interview Platform
        </p>

        <form onSubmit={handleLogin}>

          <input
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            required
          />

          <button type="submit">
            {loading
              ? "Signing In..."
              : "Login"}
          </button>
        <div className="login-switch">
  <p>
    User Account?{" "}
    <Link to="/">Login</Link>
    </p>
</div>

        </form>
      </div>

    </div>
    </>
  );
}
export default AdminLogin;