import { loadVisits } from "./visits.js";
import { stock, premiumCrops } from "./catalog.js";
import { beds } from "./island.js";

export const crops = [
  { id: "daisy", name: "Daisy", color: 0xfff8cf, price: 5, seconds: 20 },
  { id: "strawberry", name: "Strawberry", color: 0xf24d64, price: 12, seconds: 40 },
  { id: "peach", name: "Peach", color: 0xff9965, price: 20, seconds: 60 },
  ...premiumCrops,
];

export function loadGarden(data) {
  const plots = beds.map((_, index) => {
    const plot = data?.plots?.[index];
    const crop = crops.find(item => item.id === plot?.id);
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
  return { plots, harvest, coins, owned, visits: loadVisits(data?.visits) };
}

export function growth(plot, now) {
  const crop = crops.find(item => item.id === plot?.id);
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
