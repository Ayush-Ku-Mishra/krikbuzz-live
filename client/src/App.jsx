import { useEffect, useState } from "react";
import useMatchSocket from "./hooks/useMatchSocket";
import Nav from "./components/Nav";
import Spinner from "./components/Spinner";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import Scoreboard from "./components/Scoreboard";
import BallFeed from "./components/BallFeed";
import AskBox from "./components/AskBox";
import Predictions from "./components/Predictions";
import Leaderboard from "./components/Leaderboard";
import Chat from "./components/Chat";
import { useAuth } from "./context/AuthContext";
import InningsSummary from "./components/InningsSummary";

const getPage = () => location.hash.slice(1) || "home";

const STATUS = {
  loading: ["Connecting", "bg-orange-500/15 text-orange-400", "bg-orange-400"],
  live: ["Live", "bg-accent/15 text-accent", "bg-accent"],
  reconnecting: [
    "Reconnecting",
    "bg-orange-500/15 text-orange-400",
    "bg-orange-400",
  ],
  error: ["Offline", "bg-red-500/15 text-red-400", "bg-red-500"],
};

export default function App() {
  const [page, setPage] = useState(getPage);
  const { user } = useAuth();
  const { balls, status, scored, liveChat } = useMatchSocket("demo");
  const last = balls.at(-1);
  const [label, pill, dot] = STATUS[status];

  useEffect(() => {
    const onChange = () => setPage(getPage());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  const waiting = (
    <div className="card">
      <Spinner />
      {status === "error" && (
        <p className="text-center text-red-400">
          Can't load the match. Retrying...
        </p>
      )}
    </div>
  );
  const loginPrompt = (
    <a href="#profile" className="card block text-center text-accent">
      Log in to take part
    </a>
  );

  let content;
  if (page === "live") {
    content = last ? (
      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Scoreboard balls={balls} />
          <InningsSummary innings={`${last.gameNo}-${last.innings}`} />
          {user ? <AskBox /> : loginPrompt}
        </div>
        <BallFeed balls={balls} />
      </div>
    ) : (
      waiting
    );
  } else if (page === "leaderboard") {
    content = (
      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-2">
        {user ? last ? <Predictions ball={last} /> : waiting : loginPrompt}
        <Leaderboard scored={scored} />
      </div>
    );
  } else if (page === "chat") {
    content = <Chat liveChat={liveChat} status={status} />;
  } else if (page === "profile") {
    content = <Profile scored={scored} />;
  } else {
    content = (
      <Home
        balls={balls}
        scored={scored}
        waiting={waiting}
        liveChat={liveChat}
        status={status}
      />
    );
  }

  return (
    <div className="w-full">
      <header className="flex items-center gap-3 px-2 py-3 lg:px-4">
        <a href="#home" className="text-xl font-black italic">
          KRIK<span className="text-accent">BUZZ</span>
        </a>
        <span
          role="status"
          className={`ml-auto flex items-center gap-2 rounded-full px-3 py-1 text-sm ${pill}`}
        >
          <span
            aria-hidden="true"
            className={`size-2 animate-pulse rounded-full ${dot}`}
          />
          {label}
        </span>
        <Nav page={page} />
      </header>
      <main className="w-full px-2 pb-24 lg:px-4 lg:pb-4">{content}</main>
    </div>
  );
}
