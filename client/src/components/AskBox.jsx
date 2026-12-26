import { useState } from "react";
import { api } from "../api";

export default function AskBox() {
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const question = new FormData(e.target).get("question");
    setBusy(true);
    try {
      setAnswer((await api("/matches/demo/ask", { question })).answer);
    } catch (error) {
      setAnswer(error.message);
    }
    setBusy(false);
  }

  return (
    <form className="card space-y-3" onSubmit={handleSubmit}>
      <label className="block">
        Ask the match
        <input
          className="field"
          name="question"
          placeholder="Who is the top scorer?"
          maxLength={200}
          required
        />
      </label>
      <button className="btn" disabled={busy}>
        {busy ? "Thinking..." : "Ask"}
      </button>
      <p role="status">{answer}</p>
    </form>
  );
}
