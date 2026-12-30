import { test } from "node:test";
import assert from "node:assert/strict";
import { loadGarden, sellHarvest } from "../src/harvest.js";

test("a pre-market garden keeps its beds and harvests and starts at zero", () => {
  const garden = loadGarden({ plots: [{ id: "peach", watered: 100 }], harvest: { daisy: 3 } });
  assert.equal(garden.coins, 0);
  let saved;
  assert.ok(sellHarvest(garden, "daisy", 1, state => {
    saved = JSON.stringify(state);
    return true;
  }));
  const restored = loadGarden(JSON.parse(saved));
  assert.deepEqual(restored, garden);
  assert.equal(restored.harvest.daisy, 2);
  assert.equal(restored.coins, 5);
  assert.deepEqual(restored.plots[0], { id: "peach", watered: 100 });
});

test("selling a stack credits only the produce sold and cannot be repeated", () => {
  const garden = loadGarden({ coins: 5, harvest: { strawberry: 2, peach: 1 } });
  assert.ok(sellHarvest(garden, "strawberry", 2, () => true));
  assert.equal(garden.coins, 29);
  assert.equal(garden.harvest.strawberry, 0);
  assert.equal(garden.harvest.peach, 1);
  assert.equal(sellHarvest(garden, "strawberry", 2, () => true), false);
  assert.ok(sellHarvest(garden, "peach", 1, () => true));
  assert.equal(garden.coins, 49);
});

test("invalid sales and storage failure leave the whole garden untouched", () => {
  const garden = loadGarden({ coins: 15, harvest: { daisy: 2 } });
  const prior = structuredClone(garden);
  for (const qty of [0, -1, 3, 0.5, NaN]) {
    assert.equal(sellHarvest(garden, "daisy", qty, () => true), false);
  }
  assert.equal(sellHarvest(garden, "acorn", 1, () => true), false);
  assert.equal(sellHarvest(garden, "daisy", 1, () => false), false);
  assert.deepEqual(garden, prior);
});
