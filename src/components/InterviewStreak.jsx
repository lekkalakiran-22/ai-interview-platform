import { FaFire } from "react-icons/fa";

function InterviewStreak({ streak }) {
  let message = "Keep practicing every day!";

  if (streak >= 30) {
    message = "Amazing! You're an Interview Legend!";
  } else if (streak >= 14) {
    message = "Outstanding consistency!";
  } else if (streak >= 7) {
    message = "Great work! Keep it going!";
  } else if (streak >= 3) {
    message = "Nice start! Stay consistent.";
  }

  return (
    <div className="streak-card">

      <div className="streak-left">
        <div className="streak-icon">
          <FaFire />
        </div>

        <div>
          <h2>Interview Streak</h2>
          <p>{message}</p>
        </div>
      </div>

      <div className="streak-right">
        <h1>{streak}</h1>
        <span>Days</span>
      </div>

    </div>
  );
}

export default InterviewStreak;