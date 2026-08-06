import { useNavigate } from "react-router-dom";
function Hero() {
  const navigate = useNavigate();

  return (
    <section className="hero">
      <h1>Welcome Back 👋</h1>
      <p>
        Practice technical interviews and improve your confidence with AI.
      </p>
      <button onClick={() => navigate("/interview")}>
        Start Interview
      </button>
    </section>
  );
}

export default Hero;