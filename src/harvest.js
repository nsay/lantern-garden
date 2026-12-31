import { wick } from "./trail.js";
import { loadHollow, moonflower } from "./hollow.js";
import { recipes, moonflowerLantern } from "./recipes.js";
import { loadVisits } from "./visits.js";
import { stock, premiumCrops } from "./catalog.js";
import { beds } from "./island.js";

export const bloomCrops = [
  { id: "daisy", name: "Daisy", color: 0xfff8cf, price: 5, seconds: 20 },
  { id: "strawberry", name: "Strawberry", color: 0xf24d64, price: 12, seconds: 40 },
  { id: "peach", name: "Peach", color: 0xff9965, price: 20, seconds: 60 },
  ...premiumCrops,
];

export const crops = [...bloomCrops, moonflower];

export function waterDryBeds(plots, now) {
  let changed = false;
  for (const plot of plots) {
    if (plot?.watered === null) {
      plot.watered = now;
      changed = true;
    }
  }
  return changed;
}

export function loadGarden(data) {
  const plots = beds.map((_, index) => {
    const plot = data?.plots?.[index];
    const crop = bloomCrops.find(item => item.id === plot?.id);
    if (!crop) return null;
    const watered = Number.isSafeInteger(plot.watered) && plot.watered >= 0 ? plot.watered : null;
    return { id: crop.id, watered };
  });
  const harvest = {};
  for (const { id } of crops) {
    const count = data?.harvest?.[id];
    harvest[id] = Number.isSafeInteger(count) && count > 0 ? count : 0;
  }
  const coins = Number.isSafeInteger(data?.coins) && data.coins >= 0 ? data.coins : 0;
  const owned = stock.map(item => item.id).filter(id => Array.isArray(data?.owned) && data.owned.includes(id));
  const planter = data?.planter === "crafted" ? "crafted"
    : data?.planter === "known" || harvest.daisy > 0 ? "known" : null;
  const crafted = recipes.filter(({ id }) =>
    (Array.isArray(data?.crafted) && data.crafted.includes(id)) || (id === "daisy-planter" && planter === "crafted")
  ).map(({ id }) => id);
  const trail = ["accepted", "ready", "lit", "found"].includes(data?.trail) ? data.trail : "waiting";
  const hollow = trail === "found" ? loadHollow(data?.hollow) : loadHollow();
  return { plots, harvest, coins, trail, hollow, caughtButterfly: data?.caughtButterfly === true, owned, planter: crafted.includes("daisy-planter") ? "crafted" : planter, crafted, visits: loadVisits(data?.visits) };
}

export function growth(plot, now) {
  const crop = bloomCrops.find(item => item.id === plot?.id);
  if (!crop) return { stage: "empty" };
  if (plot.watered === null) return { crop, stage: "dry" };
  const elapsed = Math.max(0, now - plot.watered);
  const seconds = Math.max(0, crop.seconds - Math.floor(elapsed / 1000));
  return { crop, seconds, stage: !seconds ? "ready" : seconds > crop.seconds / 2 ? "sprout" : "bud" };
}

// Persist inventory and earnings in one write before updating the live garden.
export function sellHarvest(garden, id, quantity, persist) {
  const crop = crops.find(item => item.id === id);
  if (!crop || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > garden.harvest[id]) return false;
  const coins = garden.coins + quantity * crop.price;
  if (!Number.isSafeInteger(coins)) return false;
  const harvest = { ...garden.harvest, [id]: garden.harvest[id] - quantity };
  if (!persist({ ...garden, harvest, coins })) return false;
  garden.harvest[id] = harvest[id];
  garden.coins = coins;
  return true;
}

export function craftRecipe(garden, id, persist) {
  const isWick = id === wick.id;
  if (isWick && garden.trail !== "accepted") return false;
  const recipe = isWick ? wick : recipes.find(entry => entry.id === id);
  if (!recipe || garden.crafted.includes(id)) return false;
  if (recipe === moonflowerLantern && garden.hollow.stage !== "open") return false;
  if (id === "daisy-planter" && garden.planter !== "known") return false;
  const harvest = { ...garden.harvest };
  for (const [crop, amount] of Object.entries(recipe.ingredients)) {
    if (harvest[crop] < amount) return false;
    harvest[crop] -= amount;
  }
  const trail = isWick ? "ready" : garden.trail;
  const crafted = isWick ? garden.crafted : [...garden.crafted, id];
  const planter = id === "daisy-planter" ? "crafted" : garden.planter;
  if (!persist({ ...garden, harvest, crafted, planter, trail })) return false;
  Object.assign(garden.harvest, harvest);
  garden.trail = trail;
  garden.crafted = crafted;
  garden.planter = planter;
  return true;
}
