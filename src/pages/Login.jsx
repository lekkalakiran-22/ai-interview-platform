import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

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
      }, 1000);
    } catch (error) {
      toast.error(error.response?.data?.message || "Login Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toaster />

      <div className="auth-container">
        <form className="auth-card" onSubmit={handleSubmit}>
          <h1>Welcome Back</h1>

          <input
            type="email"
            placeholder="Email"
            name="email"
            onChange={handleChange}
            required
            disabled={loading}
          />

          <input
            type="password"
            placeholder="Password"
            name="password"
            onChange={handleChange}
            required
            disabled={loading}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        
            Don't have an account?{" "}
            <Link to="/register">Register</Link>
          <div className="admin-login-link">
          <p>
    Are you an Admin?{" "}
    <span onClick={() => navigate("/admin/login")}>
      Login here
    </span>
  </p>
</div>
        </form>
      </div>
    </>
  );
}

export default Login;