import { test } from "node:test";
import assert from "node:assert/strict";
import { loadGarden, sellHarvest } from "../src/harvest.js";
import { neighbors, advanceVisit } from "../src/visits.js";

test("existing gardens keep inventory and start with no visits", () => {
  const garden = loadGarden({ coins: 42, owned: ["beds"], harvest: { peach: 3 } });
  assert.deepEqual(garden.visits, { fern: 0, lark: 0 });
  assert.deepEqual(loadGarden({ visits: { fern: -1, lark: "3" } }).visits, garden.visits);
  assert.ok(advanceVisit(garden, "fern", "meet", () => true));
  assert.equal(advanceVisit(garden, "fern", "give", () => true), false);
  assert.equal(garden.coins, 42);
  assert.equal(garden.harvest.peach, 3);
  assert.deepEqual(garden.owned, ["beds"]);
});

for (const { id, crop } of neighbors) {
  test(id + " accepts a single gift and remembers the letter after a sale", () => {
    let saved;
    const save = state => { saved = JSON.stringify(state); return true; };
    const garden = loadGarden({ harvest: { [crop]: 2 } });
    assert.equal(advanceVisit(garden, id, "give", save), false);
    assert.ok(advanceVisit(garden, id, "meet", save));
    assert.equal(advanceVisit(garden, id, "read", save), false);
    assert.equal(advanceVisit(garden, id, "give", () => false), false);
    assert.deepEqual(garden, JSON.parse(saved));
    assert.ok(advanceVisit(garden, id, "give", save));
    const restored = loadGarden(JSON.parse(saved));
    assert.equal(restored.visits[id], 2);
    assert.equal(advanceVisit(restored, id, "give", save), false);
    assert.equal(restored.harvest[crop], 1);
    assert.ok(advanceVisit(restored, id, "read", save));
    assert.equal(advanceVisit(restored, id, "read", save), false);
    assert.ok(sellHarvest(restored, crop, 1, save));
    assert.equal(loadGarden(JSON.parse(saved)).visits[id], 3);
  });
}
