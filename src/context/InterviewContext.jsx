import { useState } from "react";
import { InterviewContext } from "./useInterview";

export function InterviewProvider({ children }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [role, setRole] = useState("MERN");
  const [difficulty, setDifficulty] = useState("Easy");

  return (
    <InterviewContext.Provider
      value={{
        questions,
        setQuestions,
        answers,
        setAnswers,
        result,
        setResult,
        role,
        setRole,
        difficulty,
        setDifficulty,
      }}
    >
      {children}
    </InterviewContext.Provider>
  );
}