import { test } from "node:test";
import assert from "node:assert/strict";
import { craftRecipe, loadGarden } from "../src/harvest.js";
import { hollowAction, moonflowerGrowMs } from "../src/hollow.js";
import { moonflowerLantern } from "../src/recipes.js";

test("the Mistdrop unlocks Lark's seed, and a watered flower opens the hollow across reloads", () => {
  let saved;
  const persist = state => { saved = JSON.stringify(state); return true; };
  let garden = loadGarden({ trail: "lit" });
  const act = (action, now, raining = false) => hollowAction(garden, action, now, raining, persist);
  assert.equal(act("accept", 0), false);
  garden.trail = "found";
  assert.equal(act("accept", 0), true);
  assert.equal(act("plant", 10), true);
  assert.equal(garden.hollow.stage, "dry");
  assert.equal(act("bloom", 99999), false);
  assert.equal(act("water", 1000), true);
  garden = loadGarden(JSON.parse(saved));
  const bloomAt = 1000 + moonflowerGrowMs;
  assert.equal(act("bloom", bloomAt - 1), false);
  assert.equal(act("bloom", bloomAt), true);
  assert.equal(loadGarden(JSON.parse(saved)).hollow.stage, "open");
});

test("rain starts growth on planting, and repeat harvests and crafting spend inventory once", () => {
  const garden = loadGarden({ trail: "found", hollow: { stage: "seed" } });
  const persist = () => true;
  const act = (action, at) => hollowAction(garden, action, at, true, persist);
  assert.equal(act("plant", 0), true);
  assert.equal(garden.hollow.stage, "growing");
  assert.equal(act("bloom", moonflowerGrowMs), true);
  assert.equal(hollowAction(garden, "harvest", moonflowerGrowMs, true, () => false), false);
  assert.equal(garden.harvest.moonflower, 0);
  assert.equal(act("harvest", moonflowerGrowMs), true);
  const regrowth = garden.hollow.nextPickAt;
  assert.equal(act("harvest", regrowth - 1), false);
  assert.equal(act("harvest", regrowth), true);
  assert.equal(craftRecipe(garden, moonflowerLantern.id, persist), true);
  assert.equal(garden.harvest.moonflower, 0);
  assert.equal(craftRecipe(garden, moonflowerLantern.id, persist), false);
});
