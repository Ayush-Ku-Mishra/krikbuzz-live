import { useState } from "react";
import { Mic } from "lucide-react";
import { api } from "../api";

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const NUMBERS = [
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
];

// speech often hears "M M player three", so turn it into "MM player 3"
const tidy = (text) =>
  text
    .replace(/\bm\.?\s?m\b\.?/gi, "MM")
    .replace(/\bd\.?\s?d\b\.?/gi, "DD")
    .replace(/player (\w+)/gi, (match, word) => {
      const i = NUMBERS.indexOf(word.toLowerCase());
      return i < 0 ? match : `player ${i + 1}`;
    });

export default function AskBox() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);

  async function ask(text, speak) {
    setBusy(true);
    let reply;
    try {
      reply = (await api("/matches/demo/ask", { question: text })).answer;
    } catch (error) {
      reply = error.message;
    }
    setAnswer(reply);
    setBusy(false);
    if (speak && window.speechSynthesis) {
      speechSynthesis.cancel();
      speechSynthesis.speak(new SpeechSynthesisUtterance(reply));
    }
  }

  function listen() {
    const recognition = new Recognition();
    recognition.lang = "en-IN";
    recognition.onresult = (e) => {
      const text = tidy(e.results[0][0].transcript).slice(0, 200);
      setQuestion(text);
      ask(text, true);
    };
    recognition.onerror = (e) =>
      setAnswer(
        e.error === "not-allowed"
          ? "Please allow microphone access."
          : "Couldn't hear you. Try again or type.",
      );
    recognition.onend = () => setListening(false);
    setListening(true);
    recognition.start();
  }

  function handleSubmit(e) {
    e.preventDefault();
    ask(question, false);
  }

  return (
    <form className="card space-y-3" onSubmit={handleSubmit}>
      <label className="block">
        Ask the match
        <input
          className="field"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Who is the top scorer?"
          maxLength={200}
          required
        />
      </label>
      <div className="flex gap-2">
        <button className="btn" disabled={busy}>
          {busy ? "Thinking..." : "Ask"}
        </button>
        {Recognition && (
          <button
            type="button"
            onClick={listen}
            disabled={busy || listening}
            aria-label="Ask by voice"
            className={`btn flex items-center gap-2 ${listening ? "animate-pulse !bg-red-500" : "!bg-white/10"}`}
          >
            <Mic size={18} aria-hidden="true" />
            {listening ? "Listening..." : "Speak"}
          </button>
        )}
      </div>
      <p role="status">{answer}</p>
    </form>
  );
}
