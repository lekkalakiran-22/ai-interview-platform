import {
  FaMedal,
  FaFire,
  FaStar,
  FaRocket
} from "react-icons/fa";

function Achievements({
  stats
}){

const badges=[];

if(stats.totalInterviews>=1)
badges.push({
icon:<FaRocket/>,
title:"First Interview"
});

if(stats.bestScore>=90)
badges.push({
icon:<FaStar/>,
title:"High Scorer"
});

if(stats.streak>=7)
badges.push({
icon:<FaFire/>,
title:"7 Day Streak"
});

if(stats.totalInterviews>=10)
badges.push({
icon:<FaMedal/>,
title:"Explorer"
});

return(

<div className="achievement-card">

  <h2>🏆 Achievements</h2>

  <div className="badge-grid">

    {badges.length === 0 ? (
      <p>No achievements yet.</p>
    ) : (
      badges.map((badge, index) => (
        <div className="badge" key={index}>

          <div className="badge-icon">
            {badge.icon}
          </div>

          <h3>{badge.title}</h3>

        </div>
      ))
    )}

  </div>

</div>
);
}

export default Achievements;