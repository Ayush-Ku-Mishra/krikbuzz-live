import { ballLabel } from "./Scoreboard";

export default function BallFeed({ balls }) {
  return (
    <section className="card">
      <h2>Ball by ball</h2>
      <ol className="feed">
        {[...balls].reverse().map((b) => (
          <li key={b.seq}>
            <strong>
              {b.over}.{b.ballInOver}
            </strong>
            <span className="badge">{ballLabel(b)}</span>
            <span>
              {b.bowler} to {b.batter}
              {b.commentary && `. ${b.commentary}`}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
