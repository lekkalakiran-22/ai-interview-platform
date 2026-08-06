

function WeeklyActivity({ activity }) {
  return (
    <div className="activity-card">

      <h2>Weekly Activity</h2>

      <div className="activity-grid">

        {activity.map((day, index) => (

          <div
            className="activity-day"
            key={index}
          >

            <div
              className={
                day.active
                  ? "activity-box active"
                  : "activity-box"
              }
            ></div>

            <span>{day.day}</span>

          </div>

        ))}

      </div>

    </div>
  );
}

export default WeeklyActivity;