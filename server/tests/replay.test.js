import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import WebSocket from "ws";
import Ball from "../src/models/Ball.js";
import { startHub, broadcast } from "../src/sockets/hub.js";

const pause = () => new Promise((r) => setTimeout(r, 100));
const ball = (seq) => ({ type: "ball", seq });

test("balls arriving around replay are not lost or duplicated", async (t) => {
  let finishQuery, queryStarted;
  const started = new Promise((r) => (queryStarted = r));
  t.mock.method(Ball, "find", () => ({
    sort: () => ({
      lean: () =>
        new Promise((r) => {
          finishQuery = r;
          queryStarted();
        }),
    }),
  }));

  const server = http.createServer();
  const wss = startHub(server);
  await new Promise((r) => server.listen(0, r));

  const client = new WebSocket(
    `ws://localhost:${server.address().port}/ws?matchId=demo&since=0`,
  );
  t.after(() => {
    client.terminate();
    wss.close();
    server.close();
  });

  const received = [];
  client.on("message", (data) => received.push(JSON.parse(data).seq));
  await started;

  broadcast("demo", ball(3)); // also in the query result
  broadcast("demo", ball(4)); // only live
  finishQuery([{ seq: 1 }, { seq: 2 }, { seq: 3 }]);
  await pause();

  broadcast("demo", ball(4)); // late repeat
  broadcast("demo", ball(5));
  await pause();

  assert.deepEqual(received, [1, 2, 3, 4, 5]);
});
