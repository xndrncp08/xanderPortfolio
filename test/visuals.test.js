import { test } from "node:test";
import assert from "node:assert/strict";
import { pluck, strings } from "../src/lib/pluck.js";

test("a plucked string repeats at its period and dies away", () => {
  let seed = 1;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const sr = 8000;
  const out = pluck(strings[0].hz, sr, 1, rand);
  const period = Math.round(sr / strings[0].hz);
  assert.equal(out.length, sr);
  const energy = (from) => out.slice(from, from + period).reduce((s, v) => s + v * v, 0);
  assert.ok(energy(period * 70) < energy(0) * 0.2, "should decay");
  assert.ok(Math.abs(out[period * 3] - out[period * 4]) < 0.2, "should be roughly periodic");
});
