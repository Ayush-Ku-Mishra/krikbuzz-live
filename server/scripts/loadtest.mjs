import WebSocket from "ws";

const BASE = "https://krikbuzz-live-7ndp.onrender.com";
const WS = BASE.replace("https", "wss");

const { lastSeq } = await (
  await fetch(`${BASE}/api/matches/demo/state`)
).json();

function connect(since) {
  const client = { seqs: [], times: new Map() };
  client.socket = new WebSocket(`${WS}/ws?matchId=demo&since=${since}`);
  client.socket.on("message", (data) => {
    const msg = JSON.parse(data);
    if (msg.type !== "ball") return;
    client.seqs.push(msg.seq);
    client.times.set(msg.seq, Date.now());
  });
  client.socket.on("error", (e) => console.log("Socket error:", e.message));
  return client;
}

const noGaps = (seqs, since) =>
  seqs.length > 0 && seqs.every((seq, i) => seq === since + i + 1);

const clients = Array.from({ length: 50 }, () => connect(lastSeq));
const replay = connect(lastSeq - 20);

let settledAt = Infinity;
let opened = 0;
for (const c of clients) {
  c.socket.on("open", () => {
    opened++;
    if (opened === clients.length) settledAt = Date.now() + 3000;
  });
}

setTimeout(() => {
  const good = clients.filter((c) => noGaps(c.seqs, lastSeq)).length;

  let worst = 0;
  let measured = 0;
  for (const seq of clients[0].seqs) {
    const times = clients.map((c) => c.times.get(seq)).filter(Boolean);
    if (times.length !== clients.length || Math.min(...times) < settledAt)
      continue;
    measured++;
    worst = Math.max(worst, Math.max(...times) - Math.min(...times));
  }

  console.log(`Clients with every ball in order: ${good}/50`);
  console.log(`Live balls timed (after all connected): ${measured}`);
  console.log(`Worst gap between first and last client: ${worst} ms`);
  console.log(
    `Replay of 20 missed balls in order: ${noGaps(replay.seqs, lastSeq - 20)}`,
  );
  process.exit(0);
}, 30000);
