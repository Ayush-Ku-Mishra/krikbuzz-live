const BASE = "https://krikbuzz-live-7ndp.onrender.com";
const M = `${BASE}/api/matches/demo`;

async function call(url, body, token) {
  const res = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  return {
    status: res.status,
    ok: res.ok,
    data: await res.json().catch(() => ({})),
  };
}

const check = (name, pass, status) =>
  console.log(`${pass ? "PASS" : "FAIL"}  ${name} (${status})`);

let r = await call(`${BASE}/api/health`);
check("health", r.data.status === "ok", r.status);

const user = {
  email: `test${Date.now()}@krikbuzz.test`,
  password: "Test@12345",
  name: "Contract Test",
};
r = await call(`${BASE}/api/auth/signup`, user);
check("signup", r.ok && !!r.data.token && !!r.data.user, r.status);

r = await call(`${BASE}/api/auth/login`, {
  email: user.email,
  password: user.password,
});
check("login", r.ok && !!r.data.token, r.status);
const token = r.data.token;

r = await call(`${BASE}/api/matches`);
check("matches", r.ok, r.status);

r = await call(`${M}/balls?since=0`);
const balls = r.data.balls || [];
check(
  "balls",
  balls.length > 0 &&
    balls.every((b) => b.type === "ball" && Number.isInteger(b.seq)),
  r.status,
);

r = await call(`${M}/predictions`, undefined, token);
const { innings, over } = r.data.open || {};
r = await call(`${M}/predictions`, { innings, over, bucket: "6-10" }, token);
check("prediction", r.ok, r.status);

r = await call(`${M}/leaderboard`);
check("leaderboard", r.ok, r.status);

r = await call(`${M}/chat`, { text: "Great match" }, token);
check("chat", r.ok, r.status);

r = await call(`${M}/chat`, { text: "you idiot" }, token);
check("abuse blocked with 422", r.status === 422, r.status);

r = await call(`${M}/ask`, { question: "Who is the top scorer?" }, token);
check("ask", !!r.data.answer, r.status);

r = await call(`${M}/simulate`, {}, token);
check("simulate refused for fan", r.status === 403, r.status);
