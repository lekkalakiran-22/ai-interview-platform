import { useNavigate } from "react-router-dom";

function RecentInterviews({ interviews }) {
  const navigate = useNavigate();

  const getScoreClass = (score) => {
    if (score >= 85) return "excellent";
    if (score >= 70) return "good";
    return "average";
  };

  return (
    <section className="recent-section">

      <div className="recent-header">
        <h2>Recent Interviews</h2>

        <button onClick={() => navigate("/history")}>
          View All →
        </button>
      </div>

      {interviews.length === 0 ? (

        <div className="empty-history">
          No interviews yet.
        </div>

      ) : (

        <table className="recent-table">

          <thead>
            <tr>
              <th>Role</th>
              <th>Difficulty</th>
              <th>Score</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>

            {interviews.map((item) => (

              <tr key={item._id}>

                <td>{item.role}</td>

                <td>
                  <span className="difficulty">
                    {item.difficulty}
                  </span>
                </td>

                <td>

                  <span
                    className={`score ${getScoreClass(item.overallScore)}`}
                  >
                    {item.overallScore}%
                  </span>

                </td>

                <td>
                  {new Date(item.createdAt).toLocaleDateString()}
                </td>

              </tr>

            ))}

          </tbody>

        </table>

      )}

    </section>
  );
}

export default RecentInterviews;