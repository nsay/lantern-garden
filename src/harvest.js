import { beds } from "./island.js";

export const crops = [
  { id: "daisy", name: "Daisy", color: 0xfff8cf, seconds: 20 },
  { id: "strawberry", name: "Strawberry", color: 0xf24d64, seconds: 40 },
  { id: "peach", name: "Peach", color: 0xff9965, seconds: 60 },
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
  return { plots, harvest };
}

export function growth(plot, now) {
  const crop = crops.find(item => item.id === plot?.id);
  if (!crop) return { stage: "empty" };
  if (plot.watered === null) return { crop, stage: "dry" };
  const elapsed = Math.max(0, now - plot.watered);
  const seconds = Math.max(0, crop.seconds - Math.floor(elapsed / 1000));
  return { crop, seconds, stage: !seconds ? "ready" : seconds > crop.seconds / 2 ? "sprout" : "bud" };
}
