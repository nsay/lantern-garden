export const hollowRegion = { name: "Moonflower Hollow", x: 23.55, z: -18.15, rx: 3.6, rz: 3.45 };
export const moonflowerBed = { x: 18.05, z: -16.75, approachX: 17.35, approachZ: -17.45 };
export const moonflowerPatch = { x: 23.9, z: -19.15, approachX: 23.8, approachZ: -18.35 };
export const hollowLane = { left: 19.05, right: 22.15, center: -18.15, halfWidth: 0.88 };
export const hollowTrees = [[-1.7, -2.35, 1.5], [0.1, -2.7, 1.7], [1.85, -2, 1.42], [2.75, -0.65, 1.22], [2.65, 1.62, 1.04]]
  .map(([dx, dz, size]) => ({ x: hollowRegion.x + dx, z: hollowRegion.z + dz, size }));
export const moonflower = { id: "moonflower", name: "Moonflower", color: 0xd9c5ff, price: 18 };
export const moonflowerGrowMs = 20_000;
const regrowMs = 25_000;

export function onHollowPath(x, z, margin = 0) {
  return x >= hollowLane.left && x <= hollowLane.right &&
    Math.abs(z - hollowLane.center) <= hollowLane.halfWidth - margin;
}

export function inHollow(x, z, margin = 0) {
  return ((x - hollowRegion.x) / (hollowRegion.rx - margin)) ** 2 +
    ((z - hollowRegion.z) / (hollowRegion.rz - margin)) ** 2 <= 1;
}

export function loadHollow(data) {
  const stage = data?.stage;
  if (stage === "open") return { stage, nextPickAt: timestamp(data.nextPickAt) };
  if (stage === "growing" && timestamp(data.readyAt) !== null) return { stage, readyAt: data.readyAt };
  if (stage === "seed" || stage === "dry") return { stage };
  return { stage: "waiting" };
}

function timestamp(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

export function hollowAction(garden, action, now, raining, persist) {
  const { stage, readyAt, nextPickAt } = garden.hollow;
  let hollow;
  let harvest = garden.harvest;
  if (action === "accept" && garden.trail === "found" && stage === "waiting") {
    hollow = { stage: "seed" };
  } else if (action === "plant" && stage === "seed") {
    hollow = raining ? { stage: "growing", readyAt: now + moonflowerGrowMs } : { stage: "dry" };
  } else if (action === "water" && stage === "dry") {
    hollow = { stage: "growing", readyAt: now + moonflowerGrowMs };
  } else if (action === "bloom" && stage === "growing" && now >= readyAt) {
    hollow = { stage: "open", nextPickAt: null };
  } else if (action === "harvest" && stage === "open" && (nextPickAt === null || now >= nextPickAt)) {
    hollow = { stage, nextPickAt: now + regrowMs };
    harvest = { ...harvest, moonflower: harvest.moonflower + 1 };
  } else return false;
  if (!persist({ ...garden, hollow, harvest })) return false;
  garden.hollow = hollow;
  garden.harvest.moonflower = harvest.moonflower;
  return true;
}

export function hollowObjective(stage) {
  return {
    waiting: "Talk to Lark by Moonbeam Creek about the overgrown lantern.",
    seed: "Cross the Waterfall Grove bridge and follow the east path to plant Lark’s moonflower seed.",
    dry: "Water the moonflower beside the overgrown lantern.",
    growing: "Let the moonflower bloom to light the path.",
    open: "Grew a moonflower and opened the path to Moonflower Hollow.",
  }[stage];
}
