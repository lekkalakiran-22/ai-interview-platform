import { useNavigate } from "react-router-dom";

function QuickActions() {

  const navigate = useNavigate();

  return (

    <div className="quick-card">

      <h2>Quick Actions</h2>

      <button
        onClick={() =>
          navigate("/admin/users")
        }
      >
        👥 Manage Users
      </button>

      <button
        onClick={() =>
          navigate("/admin/interviews")
        }
      >
        🎤 Interviews
      </button>

      <button
        onClick={() =>
          navigate("/admin/resumes")
        }
      >
        📄 Resume Reports
      </button>

      <button
        onClick={() =>
          navigate("/admin/analytics")
        }
      >
        📊 Analytics
      </button>

    </div>

  );
}

export default QuickActions;