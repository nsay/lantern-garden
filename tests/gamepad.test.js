import { test } from "node:test";
import assert from "node:assert/strict";
import { faceButtons, neighbor, stickMotion } from "../src/gamepad.js";

test("Switch and standard face layouts keep the same named actions", () => {
  assert.deepEqual(faceButtons(true), ["back", "accept", "quests", "pack"]);
  assert.deepEqual(faceButtons(false), ["accept", "back", "pack", "quests"]);
});

test("small drift stops and diagonal speed stays capped", () => {
  assert.equal(stickMotion(0.1, -0.1), null);
  const slow = stickMotion(0.45, 0);
  assert.ok(slow.speed > 0 && slow.speed < stickMotion(1, 0).speed);
  const full = stickMotion(-1, 1);
  assert.equal(full.speed, 5.4);
  assert.ok(Math.abs(Math.hypot(full.x, full.y) - 1) < 1e-8);
});

test("D-pad follows the row or column and stops at the edge", () => {
  const items = [{x:0,y:0}, {x:2,y:0}, {x:0,y:2}, {x:2,y:2}];
  assert.equal(neighbor(items, items[0], "right"), items[1]);
  assert.equal(neighbor(items, items[1], "down"), items[3]);
  assert.equal(neighbor(items, items[3], "down"), undefined);
});
