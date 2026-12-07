import { test } from "node:test";
import assert from "node:assert/strict";
import { transitBoost, finaleProgress, finalePoint } from "./signature.ts";

const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ≉ ${b}`);

test("transitBoost peaks mid-journey and is zero outside it", () => {
  assert.equal(transitBoost(0), 0);
  assert.equal(transitBoost(0.45), 1);
  assert.equal(transitBoost(0.9), 0);
  const rising = transitBoost(0.28);
  assert.ok(rising > 0 && rising < 1);
});

test("finaleProgress runs 0→1 as contact top moves from viewport bottom to 35%", () => {
  assert.equal(finaleProgress(900, 900), 0);
  assert.equal(finaleProgress(315, 900), 1);
  assert.equal(finaleProgress(-50, 900), 1);
  assert.equal(finaleProgress(2000, 900), 0);
  close(finaleProgress(607.5, 900), 0.5);
});

test("finaleProgress reaches 1 at a custom end when the page cannot scroll contact up to 35%", () => {
  // Tall viewport: at max scroll contact's top stops at 450px of 1300, short of 35% (455px)…
  assert.equal(finaleProgress(450, 1300, 460), 1);
  // …and the default end would leave it short of 1.
  assert.ok(finaleProgress(460, 1300) < 1);
  close(finaleProgress(880, 1300, 460), 0.5);
});

test("finalePoint lies on the horizon ellipse", () => {
  const [x, y, z] = finalePoint(0, 100, 0.5, 0.5);
  close(x, 2.6);
  close(y, -0.35);
  close(z, -2.0);
  close(finalePoint(25, 100, 0.5, 0.5)[1], 0.2);
});
