import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useInterview } from "../context/InterviewContext";

function Interview() {
  const [questionCount, setQuestionCount] = useState(10);

  const {
    role,
    setRole,
    difficulty,
    setDifficulty,
    setQuestions,
  } = useInterview();

  const navigate = useNavigate();

  const startInterview = async () => {
  if (!role) {
    alert("Please select an interview role.");
    return;
  }

  try {
    console.log("Role:", role);
    console.log("Difficulty:", difficulty);

    const res = await API.post("/interview/start", {
      role,
      difficulty,
      questions: questionCount,
    });

    console.log("Response:", res.data);
console.log("Questions:", res.data.questions);

    if (res.data.success) {
      setQuestions(res.data.questions);
      navigate("/interview-session");
    } else {
      alert("Failed to generate interview questions.");
    }
  } catch (err) {
    console.error(err);
    alert("Something went wrong while starting the interview.");
  }
};
  return (
    <div className="interview-page">
      <div className="setup-card">
        <h1>AI Interview Setup</h1>

        <p>Configure your interview before starting.</p>

        <label>Interview Role</label>

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="MERN">MERN</option>
          <option value="React">React</option>
          <option value="Java">Java</option>
          <option value="Python">Python</option>
          <option value="SQL">SQL</option>
          <option value="DSA">DSA</option>
        </select>

        <label>Difficulty</label>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
        >
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <label>Number of Questions</label>

        <input
          type="number"
          min="5"
          max="30"
          value={questionCount}
          onChange={(e) => setQuestionCount(Number(e.target.value))}
        />

        <button
          className="start-btn"
          onClick={startInterview}
        >
          Start AI Interview
        </button>
      </div>
    </div>
  );
}

export default Interview;