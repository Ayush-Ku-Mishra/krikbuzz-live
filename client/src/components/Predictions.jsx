import { useEffect, useState } from "react";
import { api } from "../api";

export default function Predictions({ ball }) {
  const [data, setData] = useState({ open: null, mine: null });
  const [error, setError] = useState("");
  const overDone = ball.legalBalls % 6 === 0;

  const load = () =>
    api("/matches/demo/predictions")
      .then(setData)
      .catch((e) => setError(e.message));

  useEffect(() => {
    setError("");
    load();
  }, [ball.gameNo, ball.innings, ball.over, overDone]);

  async function pick(bucket) {
    setError("");
    try {
      await api("/matches/demo/predictions", {
        innings: data.open.innings,
        over: data.open.over,
        bucket,
      });
    } catch (e) {
      setError(e.message);
    }
    load();
  }

  if (!data.open)
    return <p className="card">{error || "Loading predictions..."}</p>;

  return (
    <section className="card">
      <h2 className="text-lg font-bold">
        Predict over {data.open.over} (innings {data.open.innings})
      </h2>
      {["0-5", "6-10", "11+"].map((b) => (
        <button
          key={b}
          className="btn mr-2 mt-3 aria-pressed:opacity-100 aria-pressed:outline-3 aria-pressed:outline-gold"
          onClick={() => pick(b)}
          disabled={!!data.mine}
          aria-pressed={data.mine === b}
        >
          {b} runs
        </button>
      ))}
      <p role="status" className="mt-3">
        {error || (data.mine && `Your pick: ${data.mine}`)}
      </p>
    </section>
  );
}
