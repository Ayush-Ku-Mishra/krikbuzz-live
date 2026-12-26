import { useEffect, useState } from "react";
import { api } from "../api";

export default function useMatchSocket(matchId) {
  const [balls, setBalls] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("scorecard")) || [];
    } catch {
      return [];
    }
  });

  const [status, setStatus] = useState("loading");
  const [scored, setScored] = useState(0);
  const [liveChat, setLiveChat] = useState([]);

  // Keep the latest scorecard for offline use
  useEffect(() => {
    if (balls.length) {
      localStorage.setItem("scorecard", JSON.stringify(balls));
    }
  }, [balls]);

  useEffect(() => {
    let socket, retryTimer, silenceTimer;
    let stopped = false;
    let lastSeq = 0;

    function addBall(ball) {
      if (ball.seq <= lastSeq) return;

      lastSeq = ball.seq;

      setBalls((old) => {
        const prev = old.at(-1);

        const newInnings =
          prev &&
          (prev.gameNo !== ball.gameNo || prev.innings !== ball.innings);

        return newInnings ? [ball] : [...old, ball];
      });
    }

    function reconnect() {
      clearTimeout(silenceTimer);

      if (socket) {
        socket.onmessage = socket.onclose = null;
        socket.close();
      }

      setStatus("reconnecting");

      // Random delay, so all fans don't return at the same instant
      retryTimer = setTimeout(connect, 1000 + Math.random() * 2000);
    }

    // Balls come every 3s, so 8s of silence means the connection is dead
    function watchSilence() {
      clearTimeout(silenceTimer);
      silenceTimer = setTimeout(reconnect, 8000);
    }

    function connect() {
      if (stopped) return;

      const protocol = location.protocol === "https:" ? "wss" : "ws";

      socket = new WebSocket(
        `${protocol}://${location.host}/ws?matchId=${matchId}&since=${lastSeq}`,
      );

      watchSilence();

      socket.onopen = () => setStatus("live");

      socket.onclose = reconnect;

      socket.onmessage = (event) => {
        watchSilence();

        const message = JSON.parse(event.data);

        // Handle AI-generated commentary
        if (message.type === "commentary") {
          return setBalls((old) =>
            old.map((b) =>
              b.seq === message.ballSeq
                ? { ...b, commentary: message.text }
                : b,
            ),
          );
        }

        // Handle leaderboard updates
        if (message.type === "leaderboard") {
          return setScored((n) => n + 1);
        }

        // Handle live chat messages
        if (message.type === "chat") {
          return setLiveChat((old) => [...old, message.message].slice(-50));
        }

        // Ignore messages that aren't ball updates
        if (message.type !== "ball") return;

        // A ball was skipped: reconnect so the server replays it
        if (lastSeq > 0 && message.seq > lastSeq + 1) {
          return reconnect();
        }

        addBall(message);
      };
    }

    async function load() {
      try {
        const data = await api(`/matches/${matchId}/state`);

        if (stopped) return;

        setBalls(data.balls);
        lastSeq = data.lastSeq;

        connect();
      } catch {
        if (stopped) return;

        setStatus("error");
        retryTimer = setTimeout(load, 3000);
      }
    }

    load();

    return () => {
      stopped = true;

      clearTimeout(retryTimer);
      clearTimeout(silenceTimer);

      if (socket) {
        socket.onmessage = socket.onclose = null;
        socket.close();
      }
    };
  }, [matchId]);

  return { balls, status, scored, liveChat };
}
