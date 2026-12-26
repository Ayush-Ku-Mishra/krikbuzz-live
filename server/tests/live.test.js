import test from "node:test";
import assert from "node:assert/strict";
import WebSocket from "ws";

const BASE = "http://localhost:5000";

const get = async (path) => (await fetch(BASE + path)).json();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

test("saved balls are at most 3 seconds apart", async () => {
  const { lastSeq } = await get("/api/matches/demo/state");

  await sleep(22000);

  const { balls } = await get(`/api/matches/demo/balls?since=${lastSeq}`);

  assert.ok(balls.length >= 7, `only ${balls.length} balls`);

  const gaps = balls
    .slice(1)
    .map((b, i) => new Date(b.createdAt) - new Date(balls[i].createdAt));

  console.log("Intervals (ms):", gaps.join(", "));

  const slow = gaps.filter((g) => g > 3000);

  assert.equal(slow.length, 0, `slow intervals: ${slow}`);
});

test("stored scores add up", async () => {
  const { balls } = await get("/api/matches/demo/balls?since=0");

  let prev, total;

  for (const b of balls) {
    const at = `seq ${b.seq}`;

    if (prev) assert.equal(b.seq, prev.seq + 1, at);

    if (!prev || b.gameNo !== prev.gameNo || b.innings !== prev.innings) {
      if (prev) {
        const ended =
          prev.wickets === 10 ||
          prev.legalBalls === 120 ||
          (prev.target != null && prev.score >= prev.target);

        assert.ok(ended, `innings changed too early at ${at}`);

        if (b.innings === 2) {
          assert.equal(b.target, prev.score + 1, at);
        }
      }

      total = { score: 0, wickets: 0, legal: 0 };
    }

    assert.equal(b.over, Math.floor(total.legal / 6) + 1, at);
    assert.equal(b.ballInOver, (total.legal % 6) + 1, at);

    total.score += b.runs + b.extras;
    total.wickets += b.isWicket ? 1 : 0;
    total.legal += b.isLegal ? 1 : 0;

    assert.equal(b.score, total.score, at);
    assert.equal(b.wickets, total.wickets, at);
    assert.equal(b.legalBalls, total.legal, at);

    prev = b;
  }
});

test("50 clients get the same balls within 1 second", async (t) => {
  const clients = await Promise.all(
    Array.from(
      { length: 50 },
      () =>
        new Promise((resolve, reject) => {
          const socket = new WebSocket("ws://localhost:5000/ws?matchId=demo");

          const got = [];

          socket.on("message", (data) => {
            const message = JSON.parse(data);

            // Ignore commentary and other non-ball messages
            if (message.type !== "ball") return;

            const ball = message;

            got.push({
              seq: ball.seq,
              delay: Date.now() - new Date(ball.createdAt),
            });
          });

          socket.once("open", () => resolve({ socket, got }));

          socket.once("error", reject);
        }),
    ),
  );

  t.after(() => clients.forEach((c) => c.socket.close()));

  await sleep(12000);

  const from = Math.max(...clients.map((c) => c.got[0].seq));

  const pick = (c) => c.got.filter((m) => m.seq >= from).slice(0, 3);

  const expected = [from, from + 1, from + 2];

  for (const c of clients) {
    assert.deepEqual(
      pick(c).map((m) => m.seq),
      expected,
    );

    pick(c).forEach((m) => assert.ok(m.delay < 1000, `delay ${m.delay} ms`));
  }
});

test("state lastSeq matches its final ball", async () => {
  for (let i = 0; i < 20; i++) {
    const { balls, lastSeq } = await get("/api/matches/demo/state");

    assert.equal(lastSeq, balls.at(-1).seq);

    balls.slice(1).forEach((b, j) => assert.equal(b.seq, balls[j].seq + 1));

    await sleep(500);
  }
});
