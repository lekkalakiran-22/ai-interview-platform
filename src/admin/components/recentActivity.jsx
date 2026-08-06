import {
  FaUserPlus,
  FaFileAlt,
  FaUserTie,
} from "react-icons/fa";

function RecentActivity() {

  const activities = [
    {
      icon: <FaUserPlus />,
      title: "Kiran Registered",
      time: "2 mins ago",
    },
    {
      icon: <FaFileAlt />,
      title: "Resume Uploaded",
      time: "10 mins ago",
    },
    {
      icon: <FaUserTie />,
      title: "Interview Completed",
      time: "20 mins ago",
    },
    {
      icon: <FaUserPlus />,
      title: "New User Joined",
      time: "35 mins ago",
    },
    {
      icon: <FaFileAlt />,
      title: "Resume Analyzed",
      time: "45 mins ago",
    },
  ];

  return (
    <div className="activity-card">

      <h2>Recent Activity</h2>

      {activities.map((item, index) => (

        <div
          className="activity-item"
          key={index}
        >

          <div className="activity-icon">
            {item.icon}
          </div>

          <div>

            <h4>{item.title}</h4>

            <p>{item.time}</p>

          </div>

        </div>

      ))}

    </div>
  );
}

export default RecentActivity;