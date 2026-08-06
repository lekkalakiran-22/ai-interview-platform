

function SkillProgress({ skills }) {
  return (
    <div className="skills-card">

      <h2>Skill Progress</h2>

      {skills.length === 0 ? (
        <p>No interview data available.</p>
      ) : (
        skills.map((skill) => (
          <div
            className="skill-item"
            key={skill.role}
          >
            <div className="skill-header">
              <span>{skill.role}</span>
              <span>{skill.score}%</span>
            </div>

            <div className="progress-bar">

              <div
                className="progress-fill"
                style={{
                  width: `${skill.score}%`,
                }}
              ></div>

            </div>

          </div>
        ))
      )}

    </div>
  );
}

export default SkillProgress;