import { test } from "node:test";
import assert from "node:assert/strict";
import { buyItem, stock } from "../src/catalog.js";
import { loadGarden, sellHarvest } from "../src/harvest.js";

test("one daisy pays for the pin and ownership survives the next sale and reload", () => {
  const garden = loadGarden({ harvest: { daisy: 1, peach: 1 }, plots: [{id: "daisy", watered: 15}] });
  let saved;
  const persist = state => {
    saved = JSON.stringify(state);
    return true;
  };
  assert.deepEqual(garden.owned, []);
  assert.ok(sellHarvest(garden, "daisy", 1, persist));
  assert.ok(buyItem(garden, "pin", persist));
  assert.equal(garden.coins, 0);
  assert.ok(sellHarvest(garden, "peach", 1, persist));
  const restored = loadGarden(JSON.parse(saved));
  assert.deepEqual(restored, garden);
  assert.deepEqual(restored.owned, ["pin"]);
  assert.equal(restored.coins, 20);
  assert.equal(buyItem(restored, "pin", persist), false);
  assert.equal(restored.coins, 20);
});

test("insufficient funds, unknown products and failed saves never charge the player", () => {
  const garden = loadGarden({ coins: 10, owned: ["stars", "stars", "invalid"] });
  assert.deepEqual(garden.owned, ["stars"]);
  const prior = structuredClone(garden);
  assert.equal(buyItem(garden, "cap", () => true), false);
  assert.equal(buyItem(garden, "fake", () => true), false);
  assert.equal(buyItem(garden, "pin", () => false), false);
  assert.deepEqual(garden, prior);
});

test("all products can be purchased once with their exact total price", () => {
  const garden = loadGarden({ coins: stock.reduce((sum, item) => sum + item.price, 0) });
  for (const item of stock) assert.ok(buyItem(garden, item.id, () => true));
  assert.deepEqual(loadGarden(garden).owned, stock.map(item => item.id));
  assert.equal(garden.coins, 0);
});

test("a peach unlocks reusable sunflowers and side beds preserve earlier crops", () => {
  const plots = ["peach", "daisy", "strawberry", "peach"].map(id => ({ id, watered: 1500 }));
  const garden = loadGarden({ plots, harvest: { peach: 1 }, owned: ["pin"] });
  const save = () => true;
  assert.ok(sellHarvest(garden, "peach", 1, save));
  assert.ok(buyItem(garden, "sunflower", save));
  assert.equal(garden.coins, 0);
  garden.harvest.sunflower = 2;
  assert.ok(sellHarvest(garden, "sunflower", 2, save));
  assert.equal(buyItem(garden, "sunflower", save), false);
  assert.ok(buyItem(garden, "beds", save));
  garden.plots[5] = { id: "sunflower", watered: 2000 };
  const restored = loadGarden(JSON.parse(JSON.stringify(garden)));
  assert.equal(restored.coins, 10);
  assert.deepEqual(restored.plots, [...plots, null, garden.plots[5]]);
  for (const id of ["pin", "sunflower", "beds"]) assert.ok(restored.owned.includes(id));
});
