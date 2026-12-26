import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import Spinner from "./Spinner";

const MEDALS = [
  "border-gold to-yellow-500/15",
  "border-slate-300 to-slate-300/10",
  "border-orange-400 to-orange-500/15",
];

export default function Leaderboard({ scored }) {
  const { user } = useAuth();

  const [rows, setRows] = useState(() =>
    JSON.parse(localStorage.getItem("leaderboard") || "null"),
  );

  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api("/matches/demo/leaderboard")
      .then((d) => {
        setRows(d.leaderboard);
        localStorage.setItem("leaderboard", JSON.stringify(d.leaderboard));
        setFailed(false);
      })
      .catch(() => setFailed(true));
  }, [scored]);

  return (
    <section className="min-w-0">
      <h2 className="px-1 text-lg font-bold">Leaderboard</h2>

      {!rows && !failed && <Spinner />}

      {failed && (
        <p role="alert" className="px-1 text-orange-400">
          {rows
            ? "Offline: showing the last saved standings."
            : "Couldn't load the leaderboard."}
        </p>
      )}

      {rows?.length === 0 && <p className="px-1">No predictions yet.</p>}

      <ol className="scroll mt-3 max-h-[34rem] space-y-2">
        {rows?.map((r, i) => (
          <li
            key={r.userId}
            className={`flex items-center gap-3 rounded-2xl border-b-2 bg-gradient-to-b from-white/5 p-3 ${MEDALS[i] || "border-transparent to-white/5"}`}
          >
            <span className="w-5 shrink-0 text-white/50">{i + 1}</span>

            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-full bg-accent font-bold"
            >
              {r.name[0].toUpperCase()}
            </span>

            <span className="min-w-0 flex-1 truncate" title={r.name}>
              {r.name}
            </span>

            {r.userId === user?.id && (
              <span className="shrink-0 rounded-full bg-gold px-2 text-xs font-bold text-black">
                You
              </span>
            )}

            <strong className="shrink-0">{r.points} pts</strong>
          </li>
        ))}
      </ol>
    </section>
  );
}
