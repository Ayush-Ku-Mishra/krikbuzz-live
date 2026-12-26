import test from "node:test";
import assert from "node:assert/strict";

const post = (path, body, token) =>
  fetch(`http://localhost:5000/api${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(body),
  });

test("auth and roles", async () => {
  const account = {
    name: "Test",
    email: `t${Date.now()}@test.com`,
    password: "secret123",
  };

  const signup = await post("/auth/signup", { ...account, role: "admin" });
  const { token, user } = await signup.json();
  assert.equal(user.role, "fan");

  assert.equal((await post("/auth/signup", account)).status, 409);
  assert.equal(
    (await post("/auth/login", { ...account, password: "wrong12" })).status,
    401,
  );
  assert.equal((await post("/auth/google", { idToken: "fake" })).status, 401);
  assert.equal((await post("/matches/demo/simulate", {})).status, 401);
  assert.equal((await post("/matches/demo/simulate", {}, token)).status, 403);
});
