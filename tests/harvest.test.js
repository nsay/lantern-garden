import { test } from "node:test";
import assert from "node:assert/strict";
import { bloomCrops, growth, loadGarden } from "../src/harvest.js";
import { beds } from "../src/island.js";

test("older saves start with empty beds and no harvests", () => {
  const garden = loadGarden();
  assert.equal(garden.plots.length, beds.length);
  assert.ok(garden.plots.every(plot => plot === null));
  assert.deepEqual(garden.harvest, { daisy: 0, strawberry: 0, sunflower: 0, blueberry: 0, peach: 0, moonflower: 0 });
});

test("invalid entries do not discard healthy plants or other inventory", () => {
  const garden = loadGarden({
    plots: [{ id: "glowflower" }, { id: "peach", watered: 123 }, { id: "daisy", watered: "bad" }],
    harvest: { daisy: -2, peach: 4, strawberry: 2.5 },
  });
  assert.deepEqual(garden.plots, [null, { id: "peach", watered: 123 }, { id: "daisy", watered: null }, null, null, null]);
  assert.deepEqual(garden.harvest, { daisy: 0, strawberry: 0, sunflower: 0, blueberry: 0, peach: 4, moonflower: 0 });
});

for (const crop of bloomCrops) {
  test(crop.name + " waits for water, grows across reloads and never wilts", () => {
    const plot = { id: crop.id, watered: null };
    assert.equal(growth(plot, 1e9).stage, "dry");
    plot.watered = 1000;
    const end = plot.watered + crop.seconds * 1000;
    assert.equal(growth(plot, 0).seconds, crop.seconds);
    assert.equal(growth(plot, 1000).stage, "sprout");
    const [restored] = loadGarden(JSON.parse(JSON.stringify({ plots: [plot] }))).plots;
    assert.equal(growth(restored, end - 1).stage, "bud");
    assert.equal(growth(restored, end).stage, "ready");
    assert.equal(growth(restored, end + 365 * 86400000).stage, "ready");
  });
}
