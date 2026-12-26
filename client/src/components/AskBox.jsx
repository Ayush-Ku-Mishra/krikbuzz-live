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
    <form className="card" onSubmit={handleSubmit}>
      <label>
        Ask the match{" "}
        <input
          name="question"
          placeholder="Who is the top scorer?"
          maxLength={200}
          required
        />
      </label>
      <button disabled={busy}>{busy ? "Thinking..." : "Ask"}</button>
      <p role="status">{answer}</p>
    </form>
  );
}
