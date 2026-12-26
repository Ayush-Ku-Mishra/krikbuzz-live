import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import AuthForm from "../components/AuthForm";
import Spinner from "../components/Spinner";

export default function Profile({ scored }) {
  const { user, loading, logout } = useAuth();
  const [rows, setRows] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api("/matches/demo/leaderboard")
      .then((d) => setRows(d.leaderboard))
      .catch(() => {});
  }, [scored]);

  if (loading)
    return (
      <div className="card">
        <Spinner />
      </div>
    );
  if (!user)
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="w-full max-w-md">
          <AuthForm />
        </div>
      </div>
    );

  const index = rows.findIndex((r) => r.userId === user.id);
  const mine = rows[index];

  async function bowl() {
    try {
      const { ball } = await api("/matches/demo/simulate", {});
      setMessage(`Bowled ball #${ball.seq}`);
    } catch (e) {
      setMessage(e.message);
    }
  }

  return (
    <section className="card mx-auto max-w-md text-center">
      <h1 className="text-2xl font-bold [overflow-wrap:anywhere]">
        {user.name}
      </h1>
      <p className="text-white/60">{user.role}</p>
      <div className="mx-auto my-6 grid size-48 place-content-center rounded-full border-4 border-accent shadow-[0_0_40px_#5ba564]">
        <span className="text-white/60">Points</span>
        <strong className="text-6xl">{mine?.points ?? 0}</strong>
      </div>
      <p className="mb-2 rounded-xl bg-white/5 p-3">
        Rank: {mine ? index + 1 : "Not in top 20"}
      </p>
      <p className="mb-4 rounded-xl bg-white/5 p-3">
        Predictions: {mine?.predictions ?? "-"}
      </p>
      <div className="flex justify-center gap-3">
        {user.role === "admin" && (
          <button className="btn" onClick={bowl}>
            Bowl a ball
          </button>
        )}
        <button className="btn !bg-white/10" onClick={logout}>
          Log out
        </button>
      </div>
      <p role="status" className="mt-3">
        {message}
      </p>
    </section>
  );
}
