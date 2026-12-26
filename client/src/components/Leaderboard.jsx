import { useEffect, useState } from "react";
import { api } from "../api";

export default function Leaderboard({ scored }) {
  const [rows, setRows] = useState(null);

  useEffect(() => {
    api("/matches/demo/leaderboard")
      .then((d) => setRows(d.leaderboard))
      .catch(() => setRows([]));
  }, [scored]);

  return (
    <section className="card">
      <h2>Leaderboard</h2>
      {!rows && <p>Loading...</p>}
      {rows?.length === 0 && <p>No predictions yet.</p>}
      <ol>
        {rows?.map((r) => (
          <li key={r.userId}>
            {r.name}: {r.points} pts
          </li>
        ))}
      </ol>
    </section>
  );
}
