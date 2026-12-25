import test from "node:test";
import assert from "node:assert/strict";
import WebSocket from "ws";

const BASE_URL = "http://localhost:5000";
const WS_URL = "ws://localhost:5000";

async function getJSON(path) {
  const response = await fetch(`${BASE_URL}${path}`);
  assert.equal(response.status, 200, `${path} should return HTTP 200`);
  return response.json();
}

async function waitFor(condition, timeout = 12000) {
  const started = Date.now();

  while (Date.now() - started < timeout) {
    const result = await condition();
    if (result) return result;
    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  throw new Error("Timed out waiting for expected result");
}

function connectWebSocket(since) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(`${WS_URL}/ws?matchId=demo&since=${since}`);

    const messages = [];
    const waiters = [];

    socket.on("message", (data) => {
      const message = JSON.parse(data.toString());
      const waiter = waiters.shift();

      if (waiter) waiter(message);
      else messages.push(message);
    });

    socket.once("open", () => {
      resolve({
        socket,
        nextMessage() {
          if (messages.length) {
            return Promise.resolve(messages.shift());
          }

          return new Promise((resolveMessage, rejectMessage) => {
            const timer = setTimeout(() => {
              const index = waiters.indexOf(onMessage);
              if (index !== -1) waiters.splice(index, 1);
              rejectMessage(new Error("No WebSocket message received"));
            }, 8000);

            function onMessage(message) {
              clearTimeout(timer);
              resolveMessage(message);
            }

            waiters.push(onMessage);
          });
        },
      });
    });

    socket.once("error", reject);
  });
}

test("Krikbuzz Live engine integration", async (t) => {
  const health = await getJSON("/api/health");
  assert.equal(health.status, "ok");
  console.log("PASS: Health API");

  const matchData = await getJSON("/api/matches");
  assert.ok(matchData.matches.some((match) => match.id === "demo"));
  console.log("PASS: Demo match API");

  const initialState = await getJSON("/api/matches/demo/state");
  const startingSeq = initialState.lastSeq;

  assert.ok(Number.isInteger(startingSeq));
  console.log("PASS: Match state API");

  const missedBalls = await waitFor(async () => {
    const data = await getJSON(`/api/matches/demo/balls?since=${startingSeq}`);

    return data.balls.length >= 2 ? data.balls : null;
  });

  assert.equal(missedBalls[0].seq, startingSeq + 1);
  console.log("PASS: Simulator generates and stores balls");

  const client = await connectWebSocket(startingSeq);
  t.after(() => client.socket.close());

  const first = await client.nextMessage();
  const second = await client.nextMessage();

  assert.equal(first.type, "ball");
  assert.equal(second.type, "ball");
  assert.equal(first.seq, startingSeq + 1);
  assert.equal(second.seq, first.seq + 1);

  console.log("PASS: WebSocket replays missed balls in order");

  const liveBall = await client.nextMessage();

  assert.equal(liveBall.type, "ball");
  assert.equal(liveBall.seq, second.seq + 1);

  console.log("PASS: WebSocket continues with live balls");
});
