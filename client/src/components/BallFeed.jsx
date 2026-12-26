import { ballLabel, ballColor } from "./Scoreboard";

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

function resultText(b) {
  if (b.isWicket) return "WICKET!";
  if (b.extraType === "wide") return "Wide, 1 extra run";
  if (b.extraType === "noball")
    return `No ball, ${plural(b.runs + b.extras, "run")}`;
  if (b.extraType === "bye") return plural(b.extras, "bye");
  if (b.extraType === "legbye") return plural(b.extras, "leg bye");
  if (b.runs === 4) return "FOUR!";
  if (b.runs === 6) return "SIX!";
  return b.runs ? plural(b.runs, "run") : "No run";
}

export default function BallFeed({ balls }) {
  const overs = {};
  for (const b of balls) (overs[b.over] ||= []).push(b);

  return (
    <section className="card">
      <h2 className="mb-2 text-lg font-bold">Ball by ball</h2>
      <div className="scroll max-h-[34rem] space-y-4 pr-1">
        {Object.keys(overs)
          .reverse()
          .map((over) => {
            const list = overs[over];
            const runs = list.reduce((sum, b) => sum + b.runs + b.extras, 0);
            const wickets = list.filter((b) => b.isWicket).length;
            return (
              <div key={over}>
                <h3 className="mb-2 flex justify-between rounded-full bg-accent/15 px-4 py-1 text-sm font-semibold">
                  <span>Over {over}</span>
                  <span>
                    {plural(runs, "run")}, {plural(wickets, "wicket")}
                  </span>
                </h3>
                <ol className="space-y-2">
                  {[...list].reverse().map((b) => (
                    <li
                      key={b.seq}
                      className="flex gap-3 rounded-2xl bg-white/5 p-3"
                    >
                      <span
                        aria-hidden="true"
                        className={`grid size-11 shrink-0 place-items-center rounded-full font-bold ${ballColor(b)}`}
                      >
                        {ballLabel(b)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex justify-between gap-2 font-semibold">
                          <span>{resultText(b)}</span>
                          <span className="shrink-0 text-sm text-white/50">
                            {b.score}/{b.wickets}
                          </span>
                        </p>
                        <p className="text-xs text-white/50">
                          Ball {b.over}.{b.ballInOver} · {b.bowler} to{" "}
                          {b.batter}
                        </p>
                        {b.commentary && (
                          <p className="mt-1 text-sm text-white/80">
                            {b.commentary}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
      </div>
    </section>
  );
}
