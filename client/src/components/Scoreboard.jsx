export const ballLabel = (b) => {
  if (b.isWicket) return "W";
  if (b.extraType === "wide") return "Wd";
  if (b.extraType === "noball") return "Nb";
  if (b.extraType === "bye") return `B${b.extras}`;
  if (b.extraType === "legbye") return `Lb${b.extras}`;
  return String(b.runs);
};

export const ballColor = (b) =>
  b.isWicket
    ? "bg-red-600"
    : b.runs === 6
      ? "bg-gold text-black"
      : b.runs === 4
        ? "bg-accent"
        : "bg-white/10";

export default function Scoreboard({ balls }) {
  const last = balls.at(-1);
  const runRate = last.legalBalls
    ? ((last.score * 6) / last.legalBalls).toFixed(2)
    : "0.00";

  return (
    <section className="card bg-gradient-to-b from-[#1f3a1f] to-card">
      <h2 className="text-white/70">{last.battingTeam}</h2>
      <p className="text-6xl font-black">
        {last.score}/{last.wickets}
        <span className="ml-2 text-base font-normal text-white/50">
          {Math.floor(last.legalBalls / 6)}.{last.legalBalls % 6} ov
        </span>
      </p>
      <p>Run rate {runRate}</p>
      {last.target != null && (
        <p className="text-gold">
          {Math.max(0, last.target - last.score)} needed off{" "}
          {120 - last.legalBalls} balls
        </p>
      )}
      <ul
        className="mt-3 flex flex-wrap gap-2"
        aria-label={`Over ${last.over}`}
      >
        {balls
          .filter((b) => b.over === last.over)
          .map((b) => (
            <li
              key={b.seq}
              className={`grid size-9 place-items-center rounded-full text-sm ${ballColor(b)}`}
            >
              {ballLabel(b)}
            </li>
          ))}
      </ul>
    </section>
  );
}
