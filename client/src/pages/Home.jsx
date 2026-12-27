import { useEffect, useState } from "react";
import Leaderboard from "../components/Leaderboard";
import BallFeed from "../components/BallFeed";
import AskBox from "../components/AskBox";
import InningsSummary from "../components/InningsSummary";
import Predictions from "../components/Predictions";
import Chat from "../components/Chat";
import { useAuth } from "../context/AuthContext";

const DESKTOP = "(min-width: 1024px)";

// true on laptop screens, so phones never load the extra sections
function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() => matchMedia(DESKTOP).matches);

  useEffect(() => {
    const query = matchMedia(DESKTOP);
    const update = () => setIsDesktop(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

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

export default function Home({ balls, scored, waiting, liveChat, status }) {
  const last = balls.at(-1);
  const { user } = useAuth();
  const isDesktop = useIsDesktop();
  const [imageReady, setImageReady] = useState(false);

  return (
    <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-3">
      {/* left 67% */}
      <div className="min-w-0 space-y-3 lg:col-span-2">
        <section className="relative flex min-h-56 flex-col justify-end overflow-hidden rounded-3xl bg-black p-4 lg:aspect-[2/1] lg:p-6">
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

          <div className="relative flex items-end justify-between gap-3">
            <div className="min-w-0 -translate-y-11 lg:-translate-y-40">
              <h1 className="title-anim text-5xl font-black italic sm:text-6xl lg:text-8xl">
                CRICKET
              </h1>
              <p className="rise text-white/80">
                Every ball, live. Predict, chat and ask.
              </p>
            </div>
            <a href="#live" className="btn shrink-0">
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

        {isDesktop && last && (
          <div className="grid grid-cols-2 items-start gap-3">
            <div className="min-w-0">
              <BallFeed balls={balls} />
            </div>
            <div className="min-w-0 space-y-3">
              {user ? (
                <>
                  <Predictions ball={last} />
                  <AskBox />
                </>
              ) : (
                <a
                  href="#profile"
                  className="card block text-center text-accent"
                >
                  Log in to predict, chat and ask
                </a>
              )}
              <InningsSummary innings={`${last.gameNo}-${last.innings}`} />
            </div>
          </div>
        )}
      </div>

      {/* right 33% */}
      <div className="min-w-0 space-y-3">
        <Leaderboard scored={scored} />
        {isDesktop && <Chat liveChat={liveChat} status={status} />}
      </div>
    </div>
  );
}
