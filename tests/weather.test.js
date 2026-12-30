import { test } from "node:test";
import assert from "node:assert/strict";
import { dailyWeather } from "../src/weather.js";
import { loadGarden, waterDryBeds, growth } from "../src/harvest.js";

test("weather stays consistent across a local day and can change at midnight", () => {
  assert.equal(dailyWeather(new Date(2026, 0, 2, 23, 59)), "clear");
  assert.equal(dailyWeather(new Date(2026, 0, 3)), "rain");
  assert.equal(dailyWeather(new Date(2026, 0, 3, 23, 59)), "rain");
});

test("rain waters only dry seeds and preserves timers across reloads", () => {
  const garden = loadGarden({ plots: [
    { id: "daisy", watered: null },
    { id: "daisy", watered: 0 },
    { id: "peach", watered: 1000 },
  ] });
  assert.equal(waterDryBeds(garden.plots, 21000), true);
  const { plots } = loadGarden(JSON.parse(JSON.stringify(garden)));
  assert.equal(waterDryBeds(plots, 25000), false);
  assert.equal(plots[0].watered, 21000);
  assert.equal(growth(plots[1], 25000).stage, "ready");
  assert.equal(plots[2].watered, 1000);
  assert.equal(plots[3], null);
});
