import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

export default function Chat({ liveChat, status }) {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");

  // reload after a reconnect, so missed messages appear
  useEffect(() => {
    if (status === "live")
      api("/matches/demo/chat")
        .then((d) => setHistory(d.messages))
        .catch(() => {});
  }, [status]);

  const messages = [
    ...new Map([...history, ...liveChat].map((m) => [m.id, m])).values(),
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
      <h2>Fan chat</h2>
      {messages.length === 0 && <p>No messages yet.</p>}
      <ul className="feed">
        {[...messages].reverse().map((m) => (
          <li key={m.id}>
            <strong>{m.name}</strong> {m.text}
          </li>
        ))}
      </ul>
      {user ? (
        <form onSubmit={send}>
          <label>
            Message <input name="text" maxLength={200} required />
          </label>
          <button>Send</button>
        </form>
      ) : (
        <p>Log in to chat.</p>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
