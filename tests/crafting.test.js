import { test } from "node:test";
import assert from "node:assert/strict";
import { craftRecipe, loadGarden, sellHarvest } from "../src/harvest.js";

test("existing daisies teach the recipe and selling them does not erase it", () => {
  assert.equal(loadGarden().planter, null);
  const garden = loadGarden({ harvest: { daisy: 2 } });
  assert.equal(garden.planter, "known");
  assert.equal(craftRecipe(garden, "daisy-planter", () => assert.fail("too few daisies")), false);
  sellHarvest(garden, "daisy", 2, () => true);
  assert.equal(loadGarden(garden).planter, "known");
});

test("crafting spends three daisies once and preserves other progress across reloads", () => {
  const garden = loadGarden({ harvest: { daisy: 7, peach: 1 }, coins: 9, owned: ["stars"], visits: { fern: 2 } });
  const expected = structuredClone(garden);
  expected.harvest.daisy = 4;
  expected.planter = "crafted";
  expected.crafted = ["daisy-planter"];
  let saved;
  assert.ok(craftRecipe(garden, "daisy-planter", data => {
    saved = JSON.stringify(data);
    return true;
  }));
  assert.deepEqual(garden, expected);
  const restored = loadGarden(JSON.parse(saved));
  assert.deepEqual(restored, expected);
  assert.equal(craftRecipe(restored, "daisy-planter", () => assert.fail("already crafted")), false);
});

test("a failed write keeps the recipe and all supplies available for retry", () => {
  const garden = loadGarden({ harvest: { daisy: 3 } });
  const before = structuredClone(garden);
  assert.equal(craftRecipe(garden, "daisy-planter", () => false), false);
  assert.deepEqual(garden, before);
  assert.ok(craftRecipe(garden, "daisy-planter", () => true));
  assert.equal(garden.harvest.daisy, 0);
});

test("a mixed recipe takes each ingredient once and rejects partial supplies", () => {
  const garden = loadGarden({ harvest: { peach: 2, daisy: 0 } });
  assert.equal(craftRecipe(garden, "peach-table", () => assert.fail("no daisy")), false);
  assert.equal(garden.harvest.peach, 2);
  garden.harvest.daisy = 3;
  assert.equal(craftRecipe(garden, "peach-table", () => true), true);
  assert.equal(garden.harvest.peach, 0);
  assert.equal(garden.harvest.daisy, 2);
  assert.deepEqual(loadGarden(garden).crafted, ["peach-table"]);
});

test("the older crafted planter becomes a recipe item without charging the player", () => {
  const garden = loadGarden({ planter: "crafted", harvest: { daisy: 6 } });
  assert.deepEqual(garden.crafted, ["daisy-planter"]);
  assert.equal(craftRecipe(garden, "daisy-planter", () => assert.fail("already made")), false);
  assert.equal(garden.harvest.daisy, 6);
});
