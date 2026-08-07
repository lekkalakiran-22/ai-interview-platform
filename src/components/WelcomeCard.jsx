import { useNavigate } from "react-router-dom";
import {
  FaArrowRight,
  FaRocket,
  FaChartLine,
} from "react-icons/fa";

function WelcomeCard({ user }) {
  const navigate = useNavigate();
  const BASE_URL = "https://ai-interview-platform-backend-q91i.onrender.com";
  const hour = new Date().getHours();

  let greeting = "Good Evening";

  if (hour < 12) greeting = "Good Morning";
  else if (hour < 17) greeting = "Good Afternoon";

  return (
    <section className="welcome-card">

      <div className="welcome-left">

        <span className="welcome-badge">
          <FaRocket />
          AI Powered Interview Platform
        </span>

        <h1>
          {greeting},{" "}
          <span>{user?.name}</span> 👋
        </h1>

        <p>
          Practice technical interviews with AI,
          improve your confidence, and track
          your progress in one place.
        </p>

        <div className="welcome-buttons">

          <button
            className="primary-btn"
            onClick={() => navigate("/interview")}
          >
            Start Interview
            <FaArrowRight />
          </button>

          <button
            className="secondary-btn"
            onClick={() => navigate("/history")}
          >
            <FaChartLine />
            View Progress
          </button>

        </div>

      </div>

      <div className="welcome-right">

        {user?.profileImage ? (

          <img
  src={`${BASE_URL}/uploads/profile/${user.profileImage}`}
  alt="Profile"
/>

        ) : (

          <div className="hero-avatar">
            {user?.name?.charAt(0).toUpperCase()}
          </div>

        )}

      </div>

    </section>
  );
}

export default WelcomeCard;