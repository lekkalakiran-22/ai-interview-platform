import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminAPI from "../../api/adminAxios";
import "../../App.css";
import { Link } from "react-router-dom";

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
      email,
      password,
    });

    console.log("Login Response:", res.data);

    if (res.data.success) {
      localStorage.setItem("adminToken", res.data.token);
      alert("Saved Token: " + localStorage.getItem("adminToken"));

      localStorage.setItem(
        "admin",
        JSON.stringify(res.data.admin)
      );

      console.log(
        "Saved Token:",
        localStorage.getItem("adminToken")
      );

      navigate("/admin/dashboard");
    }

  } catch (err) {
    console.log(err);

    alert(
      err.response?.data?.message ||
      "Admin Login Failed"
    );

  } finally {
    setLoading(false);
  }
};
return (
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
  );
}
export default AdminLogin;