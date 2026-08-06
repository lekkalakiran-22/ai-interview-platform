import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useInterview } from "../context/InterviewContext";
import API from "../api/axios";
function InterviewSession() {
const {
  questions,
  setAnswers,
  setResult,
  role,
  difficulty,
} = useInterview();
  const navigate = useNavigate();

  const [current, setCurrent] = useState(0);
  const [localAnswers, setLocalAnswers] = useState([]);

  if (!questions || questions.length === 0) {
    return (
      <div className="session-container">
        <div className="question-card">
          <h2>No Interview Found</h2>
          <button onClick={() => navigate("/interview")}>
            Back
          </button>
        </div>
      </div>
    );
  }

  const handleAnswer = (e) => {
    const temp = [...localAnswers];

    temp[current] = {
      question: questions[current].question,
      answer: e.target.value,
    };

    setLocalAnswers(temp);
  };

  const nextQuestion = () => {
    if (current < questions.length - 1) {
      setCurrent(current + 1);
    }
  };

  const previousQuestion = () => {
    if (current > 0) {
      setCurrent(current - 1);
    }
  };

  const submitInterview = async () => {
  if (localAnswers.length !== questions.length) {
    alert("Please answer all questions before submitting.");
    return;
  }

  const unanswered = localAnswers.some(
    (item) => !item?.answer?.trim()
  );

  if (unanswered) {
    alert("Please answer all questions before submitting.");
    return;
  }

  try {
    setAnswers(localAnswers);

    const res = await API.post("/evaluation", {
  role,
  difficulty,
  answers: localAnswers,
});

    setResult(res.data);

    navigate("/result");
  }catch (err) {
  console.error("Evaluation Error:", err);

  if (err.response) {
    console.log("Status:", err.response.status);
    console.log("Response:", err.response.data);
  }

  alert("Failed to evaluate interview.");
}
  };
  return (
    <div className="session-container">
      <div className="question-card">

        <h2>
          Question {current + 1} of {questions.length}
        </h2>

        <h3>{questions[current].question}</h3>

        <textarea
          rows="8"
          placeholder="Type your answer..."
          value={localAnswers[current]?.answer || ""}
          onChange={handleAnswer}
        />

        <div className="buttons">

          <button
            onClick={previousQuestion}
            disabled={current === 0}
          >
            Previous
          </button>

          {current === questions.length - 1 ? (
            <button onClick={submitInterview}>
              Submit
            </button>
          ) : (
            <button onClick={nextQuestion}>
              Next
            </button>
          )}

        </div>

      </div>
    </div>
  );
}

export default InterviewSession;