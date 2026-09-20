

function WeeklyActivity({ activity = [] }) {
  return (
    <div className="dash-card">
      <div className="dash-card-header">
        <div>
          <h2>Weekly Consistency</h2>
          <p>Activity cadence over the past 7 days</p>
        </div>
      </div>

      <div className="week-tracker-grid">
        {activity.map((item, index) => (
          <div className="week-day-pill" key={index}>
            <div
              className={`week-day-dot ${item.active ? "active" : ""}`}
              title={`${item.day}: ${item.active ? "Completed interview" : "No interview"}`}
            />
            <span className="week-day-name">{item.day}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WeeklyActivity;