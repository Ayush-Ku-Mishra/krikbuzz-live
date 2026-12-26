export const ballLabel = (b) => {
  if (b.isWicket) return "W";
  if (b.extraType === "wide") return "Wd";
  if (b.extraType === "noball") return "Nb";
  if (b.extraType === "bye") return `B${b.extras}`;
  if (b.extraType === "legbye") return `Lb${b.extras}`;
  return String(b.runs);
};

export default function Scoreboard({ balls }) {
  const last = balls.at(-1);
  const overs = `${Math.floor(last.legalBalls / 6)}.${last.legalBalls % 6}`;
  const runRate = last.legalBalls
    ? ((last.score * 6) / last.legalBalls).toFixed(2)
    : "0.00";
  const thisOver = balls.filter((b) => b.over === last.over);

  return (
    <section className="card">
      <h2>{last.battingTeam}</h2>
      <p className="score">
        {last.score}/{last.wickets} <small>({overs} ov)</small>
      </p>
      <p>Run rate {runRate}</p>
      {last.target != null && (
        <p>
          Target {last.target}: {Math.max(0, last.target - last.score)} needed
          off {120 - last.legalBalls} balls
        </p>
      )}
      <ul className="over" aria-label={`Over ${last.over}`}>
        {thisOver.map((b) => (
          <li key={b.seq}>{ballLabel(b)}</li>
        ))}
      </ul>
    </section>
  );
}
