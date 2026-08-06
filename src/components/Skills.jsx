
function Skills() {

  const skills = [
    "MERN",
    "React",
    "Java",
    "Python",
    "SQL",
    "DSA"
  ];

  return (
    <section className="skills">

      <h2>Select Interview Domain</h2>

      <div className="skill-grid">

        {skills.map((skill) => (
          <div className="skill-card" key={skill}>
            {skill}
          </div>
        ))}

      </div>

    </section>
  );
}

export default Skills;