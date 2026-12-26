import test from "node:test";
import assert from "node:assert/strict";
import {
  pointsFor,
  bucketFor,
  nextOpenOver,
} from "../src/services/predictionService.js";

test("points and buckets", () => {
  assert.equal(bucketFor(5), "0-5");
  assert.equal(bucketFor(11), "11+");
  assert.equal(pointsFor("6-10", "6-10"), 10);
  assert.equal(pointsFor("0-5", "6-10"), 3);
  assert.equal(pointsFor("0-5", "11+"), 0);
});

test("innings break opens over 1", () => {
  const open = nextOpenOver(
    { gameNo: 1, innings: 1, over: 7 },
    { gameNo: 1, innings: 2 },
  );
  assert.deepEqual(open, { gameNo: 1, innings: 2, over: 1 });
});
