
function Stats() {
  const stats = [
    {
      title: "Interviews",
      value: 12,
    },
    {
      title: "Average Score",
      value: "84%",
    },
    {
      title: "Best Score",
      value: "96%",
    },
    {
      title: "Success Rate",
      value: "92%",
    },
  ];

  return (
    <section className="stats">

      {stats.map((item) => (
        <div className="card" key={item.title}>
          <h2>{item.value}</h2>
          <p>{item.title}</p>
        </div>
      ))}

    </section>
  );
}

export default Stats;