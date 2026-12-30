import { test } from "node:test";
import assert from "node:assert/strict";
import { craftRecipe, loadGarden } from "../src/harvest.js";
import { advanceTrail, trailOpen, wick } from "../src/trail.js";

test("the wick consumes crops once and stays separate from furniture and friendship", () => {
  let saved;
  const save = data => { saved = structuredClone(data); return true; };
  const garden = loadGarden({ visits: { lark: 3 }, harvest: { daisy: 4, peach: 2 }, crafted: ["blueberry-vase"] });
  assert.equal(craftRecipe(garden, wick.id, save), false);
  assert.ok(advanceTrail(garden, "accepted", save));
  assert.equal(advanceTrail(garden, "lit", save), false);
  assert.equal(craftRecipe(garden, wick.id, () => false), false);
  assert.equal(garden.harvest.daisy, 4);
  assert.ok(craftRecipe(garden, wick.id, save));
  const ready = loadGarden(saved);
  assert.equal(ready.harvest.daisy, 2);
  assert.equal(ready.harvest.peach, 1);
  assert.equal(craftRecipe(ready, wick.id, save), false);
  assert.deepEqual(ready.crafted, ["blueberry-vase"]);
  assert.equal(ready.visits.lark, 3);
  assert.equal(advanceTrail(ready, "lit", () => false), false);
  assert.equal(trailOpen(ready.trail), false);
  assert.ok(advanceTrail(ready, "lit", save));
  assert.ok(trailOpen(loadGarden(saved).trail));
  assert.ok(advanceTrail(ready, "found", save));
  assert.equal(loadGarden(saved).trail, "found");
  assert.ok(trailOpen(saved.trail));
});
