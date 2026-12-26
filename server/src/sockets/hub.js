import { WebSocketServer } from "ws";
import Ball from "../models/Ball.js";
import toPublic from "../utils/toPublic.js";
import { startBus, publish } from "./bus.js";

let wss;

const send = (socket, data) => {
  if (socket.readyState === socket.OPEN) {
    socket.send(JSON.stringify(data));
  }
};

// Send only balls that haven't already been sent
const sendBall = (socket, ball) => {
  if (ball.seq <= socket.lastSeq) return;

  socket.lastSeq = ball.seq;
  send(socket, ball);
};

// Send to the fans connected to this instance
function deliver(matchId, message) {
  wss?.clients.forEach((socket) => {
    if (socket.matchId !== matchId) return;

    // Send non-ball messages directly
    if (message.type !== "ball") return send(socket, message);

    if (socket.waiting) {
      socket.waiting.push(message);
    } else {
      sendBall(socket, message);
    }
  });
}

export function broadcast(matchId, message) {
  if (!publish({ kind: "client", matchId, message })) {
    deliver(matchId, message);
  }
}

const seenElsewhere = {};
let openOverHandler = () => {};

export const onOpenOver = (handler) => (openOverHandler = handler);

export const shareOpenOver = (open) => publish({ kind: "open", open });

function receive({ kind, matchId, message, open }) {
  if (kind === "client") deliver(matchId, message);

  if (kind === "watching") {
    seenElsewhere[matchId] = Date.now();
  }

  if (kind === "open") {
    openOverHandler(open);
  }
}

const hasLocalWatchers = (matchId) =>
  [...(wss?.clients || [])].some((s) => s.matchId === matchId);

// Fans may be connected to this instance or another one
export const hasWatchers = (matchId) =>
  hasLocalWatchers(matchId) ||
  Date.now() - (seenElsewhere[matchId] || 0) < 15000;

export function startHub(server) {
  wss = new WebSocketServer({
    server,
    path: "/ws",
  });

  wss.on("connection", async (socket, req) => {
    const params = new URL(req.url, "http://localhost").searchParams;

    const since = params.get("since");

    socket.matchId = params.get("matchId");
    socket.lastSeq = Number(since) || 0;

    socket.alive = true;

    socket.on("pong", () => {
      socket.alive = true;
    });

    socket.on("error", () => {});

    if (since === null) return; // New fan: live balls only

    socket.waiting = [];

    try {
      const missed = await Ball.find({
        matchId: socket.matchId,
        seq: { $gt: socket.lastSeq },
      })
        .sort({ seq: 1 })
        .lean();

      // Send missed balls from database
      missed.forEach((ball) => {
        sendBall(socket, toPublic(ball));
      });

      // Send balls received while replaying
      socket.waiting.forEach((ball) => {
        sendBall(socket, ball);
      });

      // Replay completed; switch to live mode
      socket.waiting = null;
    } catch {
      socket.close(); // Client will reconnect
    }
  });

  // Remove dead connections every 30 seconds
  const heartbeat = setInterval(() => {
    wss.clients.forEach((socket) => {
      if (!socket.alive) {
        return socket.terminate();
      }

      socket.alive = false;
      socket.ping();
    });
  }, 30000);

  wss.on("close", () => {
    clearInterval(heartbeat);
  });

  // Start Redis message bus
  startBus(receive).catch((e) => console.error("Redis:", e.message));

  // Tell other instances that fans are watching here
  setInterval(() => {
    if (hasLocalWatchers("demo")) {
      publish({ kind: "watching", matchId: "demo" });
    }
  }, 5000);

  return wss;
}
