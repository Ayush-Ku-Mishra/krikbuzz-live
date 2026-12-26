import { useState } from "react";
import Leaderboard from "../components/Leaderboard";

const Team = ({ name }) => (
  <div className="flex min-w-0 flex-col items-center gap-2 text-center text-sm">
    <span className="grid size-12 place-items-center rounded-full border-2 border-accent bg-black/40 font-black">
      {name
        .split(" ")
        .map((w) => w[0])
        .join("")}
    </span>
    <span>{name}</span>
  </div>
);

export default function Home({ balls, scored, waiting }) {
  const last = balls.at(-1);
  const [imageReady, setImageReady] = useState(false);

  return (
    <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-3">
      <div className="min-w-0 space-y-3 lg:col-span-2">
        <section className="relative overflow-hidden rounded-3xl bg-black px-5 py-12 lg:py-20">
          {!imageReady && (
            <div
              aria-hidden="true"
              className="absolute inset-0 animate-pulse bg-white/10"
            />
          )}
          <img
            src="/batter.png"
            alt=""
            onLoad={() => setImageReady(true)}
            onError={() => setImageReady(true)}
            className={`absolute inset-0 size-full object-cover object-right transition-opacity duration-500 ${imageReady ? "opacity-100" : "opacity-0"}`}
          />

          <div className="relative z-10 translate-y-9 sm:translate-y-5">
            <h1 className="title-anim text-5xl font-black italic sm:text-6xl lg:text-8xl">
              CRICKET
            </h1>
            <p className="rise relative mb-6 max-w-[60%] text-white/80">
              Every ball, live. Predict, chat and ask.
            </p>
            <a
              href="#live"
              className="btn relative ml-auto block w-fit origin-right scale-90"
            >
              Watch live ›
            </a>
          </div>
        </section>

        {last ? (
          <a href="#live" className="card block">
            <div className="grid grid-cols-[1fr_8rem_1fr] items-center gap-2">
              <Team name="Mumbai Mavericks" />
              <div className="text-center tabular-nums">
                <p className="text-3xl font-black">
                  {last.score}/{last.wickets}
                </p>
                <p className="text-xs text-white/60">{last.battingTeam}</p>
              </div>
              <Team name="Delhi Dynamos" />
            </div>
            <dl className="mt-4 grid grid-cols-3 border-t border-white/10 pt-3 text-center text-sm">
              <div>
                <dt className="text-white/50">Overs</dt>
                <dd>
                  {Math.floor(last.legalBalls / 6)}.{last.legalBalls % 6}
                </dd>
              </div>
              <div>
                <dt className="text-white/50">Innings</dt>
                <dd>{last.innings}</dd>
              </div>
              <div>
                <dt className="text-white/50">Target</dt>
                <dd>{last.target ?? "-"}</dd>
              </div>
            </dl>
          </a>
        ) : (
          waiting
        )}
      </div>

      <Leaderboard scored={scored} />
    </div>
  );
}
