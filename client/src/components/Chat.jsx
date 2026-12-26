import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import Spinner from "./Spinner";

export default function Chat({ liveChat, status }) {
  const { user } = useAuth();
  const [history, setHistory] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "live")
      api("/matches/demo/chat")
        .then((d) => setHistory(d.messages))
        .catch(() => setHistory([]));
  }, [status]);

  const messages = [
    ...new Map(
      [...(history || []), ...liveChat].map((m) => [m.id, m]),
    ).values(),
  ].slice(-50);

  async function send(e) {
    e.preventDefault();
    const form = e.target;
    setError("");
    try {
      await api("/matches/demo/chat", { text: new FormData(form).get("text") });
      form.reset();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="card">
      <h2 className="text-lg font-bold">Fan chat</h2>
      {!history && <Spinner />}
      {history && messages.length === 0 && (
        <p className="mt-2 text-white/60">No messages yet.</p>
      )}
      <ul className="scroll my-3 max-h-[55vh] space-y-2 pr-1">
        {[...messages].reverse().map((m) => (
          <li
            key={m.id}
            className="rounded-2xl bg-white/5 p-3 [overflow-wrap:anywhere]"
          >
            <strong className="text-accent">{m.name}</strong> {m.text}
          </li>
        ))}
      </ul>
      {user ? (
        <form onSubmit={send}>
          <label className="block">
            Message{" "}
            <input className="field" name="text" maxLength={200} required />
          </label>
          <button className="btn mt-2">Send</button>
        </form>
      ) : (
        <a href="#profile" className="text-accent">
          Log in to chat
        </a>
      )}
      {error && (
        <p role="alert" className="mt-2 text-red-300">
          {error}
        </p>
      )}
    </section>
  );
}
