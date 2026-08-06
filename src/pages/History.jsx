import { useEffect, useState } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";
function History() {
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await API.get("/history");
      setHistory(res.data.history);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="history-page">

      <h1>Interview History</h1>
    <button
    className="dashboard-btn"
    onClick={() => navigate("/dashboard")}
  >
    ← Go to Dashboard
  </button>
      {history.length === 0 ? (
        <h3>No Interview History Found</h3>
      ) : (
        history.map((item) => (
          
          <div className="history-card" key={item._id}>
          <div className="history-header">
</div>
            <div className="history-header">
              <h2>{item.role}</h2>
              <span className="score-badge">
                {item.overallScore}/100
              </span>
            </div>

            <p>
              <strong>Difficulty:</strong> {item.difficulty}
            </p>

            <p>
              <strong>Technical Score:</strong>{" "}
              {item.technicalScore}/100
            </p>

            <p>
              <strong>Communication Score:</strong>{" "}
              {item.communicationScore}/100
            </p>

            <p>
              <strong>Date:</strong>{" "}
              {new Date(item.createdAt).toLocaleString()}
            </p>

            <p className="feedback">
              <strong>Feedback:</strong> {item.feedback}
            </p>
          <button>
          
          </button>
          </div>
        ))
      )}
</div>
  );
}

export default History;