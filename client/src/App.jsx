import { useAuth } from "./context/AuthContext";
import useMatchSocket from "./hooks/useMatchSocket";

import AuthForm from "./components/AuthForm";
import AccountBar from "./components/AccountBar";
import Scoreboard from "./components/Scoreboard";
import BallFeed from "./components/BallFeed";
import AskBox from "./components/AskBox";
import Predictions from "./components/Predictions";
import Leaderboard from "./components/Leaderboard";
import Chat from "./components/Chat";

export default function App() {
  const { user, loading } = useAuth();
  const { balls, status, scored, liveChat } = useMatchSocket("demo");

  return (
    <main>
      <h1>Krikbuzz Live</h1>

      <p role="status">
        {
          {
            loading: "Loading match...",
            live: "🔴 Live",
            reconnecting: "Reconnecting...",
            error: "Can't load the match. Retrying...",
          }[status]
        }
      </p>

      {balls.length > 0 ? (
        <>
          <Scoreboard balls={balls} />

          {user && <Predictions ball={balls.at(-1)} />}

          <Leaderboard scored={scored} />

          {user && <AskBox />}

          <BallFeed balls={balls} />
        </>
      ) : (
        status === "live" && <p>Waiting for the first ball...</p>
      )}

      <Chat liveChat={liveChat} status={status} />

      {!loading && (user ? <AccountBar /> : <AuthForm />)}
    </main>
  );
}
