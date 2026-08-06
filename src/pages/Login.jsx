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
      const { data } = await API.post("/auth/login", formData);

     localStorage.setItem("token", data.token);
localStorage.setItem("user", JSON.stringify(data.user));

      toast.success("Login Successful");

      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 1500);
    } catch (error) {
      toast.error(error.response?.data?.message || "Login Failed");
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
          />

          <input
            type="password"
            placeholder="Password"
            name="password"
            onChange={handleChange}
            required
          />

          <button type="submit">Login</button>
        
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