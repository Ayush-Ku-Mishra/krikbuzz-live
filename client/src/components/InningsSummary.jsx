import { useEffect, useState } from "react";
import { api } from "../api";

export default function InningsSummary({ innings }) {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    const load = () =>
      api("/matches/demo/summary")
        .then((d) => setSummary(d.summary))
        .catch(() => {});
    load();
    // the new summary takes a few seconds to be written
    const timer = setTimeout(load, 10000);
    return () => clearTimeout(timer);
  }, [innings]);

  if (!summary) return null;

  return (
    <section className="card [overflow-wrap:anywhere]">
      <h2 className="font-bold">Last innings</h2>
      <p className="text-accent">{summary.title}</p>
      <p className="my-2">{summary.text}</p>
      <ul className="list-disc pl-5 text-sm text-white/70">
        {summary.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
    </section>
  );
}
