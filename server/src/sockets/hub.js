import { WebSocketServer } from "ws";
import Ball from "../models/Ball.js";
import toPublic from "../utils/toPublic.js";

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

export function broadcast(matchId, message) {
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

// Check whether a match has connected WebSocket clients
export const hasWatchers = (matchId) =>
  [...(wss?.clients || [])].some((s) => s.matchId === matchId);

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

  return wss;
}
