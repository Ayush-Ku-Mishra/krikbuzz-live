import test from "node:test";
import assert from "node:assert";
import { applyBall, startState } from "../src/services/scoreService.js";

test("wide adds a run but is not a legal ball", () => {
  const { ball } = applyBall(startState(), { type: "wide" });
  assert.equal(ball.score, 1);
  assert.equal(ball.legalBalls, 0);
});

test("one bye is legal and swaps the batters", () => {
  const { ball, nextState } = applyBall(startState(), { type: "bye", runs: 1 });
  assert.equal(ball.legalBalls, 1);
  assert.equal(nextState.striker, 1);
});

test("no-ball adds one extra and is not legal", () => {
  const { ball } = applyBall(startState(), {
    type: "noball",
    runs: 0,
  });

  assert.equal(ball.score, 1);
  assert.equal(ball.extras, 1);
  assert.equal(ball.legalBalls, 0);
});

test("leg-bye is a legal delivery", () => {
  const { ball, nextState } = applyBall(startState(), {
    type: "legbye",
    runs: 1,
  });

  assert.equal(ball.score, 1);
  assert.equal(ball.extras, 1);
  assert.equal(ball.legalBalls, 1);
  assert.equal(nextState.striker, 1);
});

test("sixth legal ball completes the over", () => {
  const state = {
    ...startState(),
    legalBalls: 5,
  };

  const { ball, nextState } = applyBall(state, {
    runs: 0,
  });

  assert.equal(ball.over, 1);
  assert.equal(ball.ballInOver, 6);
  assert.equal(nextState.legalBalls, 6);
  assert.equal(nextState.striker, 1);
  assert.equal(nextState.nonStriker, 0);
});

test("wicket increases wicket count", () => {
  const { ball, nextState } = applyBall(startState(), {
    type: "wicket",
  });

  assert.equal(ball.isWicket, true);
  assert.equal(ball.wickets, 1);
  assert.equal(nextState.striker, 2);
});
