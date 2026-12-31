import { hollowRegion, inHollow } from "./hollow.js";
import { grove } from "./trail.js";
export const island = { x: 23, z: 14 };
export const creek = { x: 10, width: 3.2, stones: 5 };
export const doorway = { x: 17.6, z: -0.75 };
export const bloom = { name: "Bloom Isle", x: 22.9, z: 15.55, rx: 5.9, rz: 6 };
export const workbench = { x: 19.35, z: 12, width: 1.54, depth: 0.74 };
export const gardenBridge = { x: 19.35, start: 5.9, end: 10.65, endX: 21.4, halfWidth: 1.02 };

export function bridgeX(z) {
  const { x, start, end, endX } = gardenBridge;
  return x + (endX - x) * (z - start) / (end - start);
}

export function onBloom(x, z, margin = 0) {
  return ((x - bloom.x) / (bloom.rx - margin)) ** 2 + ((z - bloom.z) / (bloom.rz - margin)) ** 2 <= 1;
}

export const market = { name: "Maple’s Market", x: -10.8, z: -4.65 };
export const marketPath = Array.from({ length: 9 }, (_, i) => ({
  x: -8.2 - i * 0.32, z: 0.57 - i * 0.43,
}));

export const destinations = [
  { name: "Lantern Meadow", x: -0.95, z: 2.85 },
  { name: "Whispering Woods", x: -15, z: -1 },
  { name: "Moonbeam Creek", x: 10, z: 0 },
  { name: "Hearth Hill", x: doorway.x, z: 1.25 },
  bloom, market,
];

export function areaAt(x, z, hollowOpen = false) {
  if (hollowOpen && inHollow(x, z, 0.48)) return hollowRegion;
  if (z < -14) return grove;
  if (onBloom(x, z)) return bloom;
  if (Math.hypot(x - market.x, z - market.z - 0.7) < 3.5) return market;
  if (x < -7.5) return destinations[1];
  if (x > 13) return destinations[3];
  if (x > 7) return destinations[2];
  return destinations[0];
}

export function elevation(x, z) {
  if (z < -14) return 0;
  const t = Math.min(1, Math.max(0, (x - 12) / 5));
  return 2.4 * t * t * (3 - 2 * t);
}

export function crossing(x, z) {
  return Math.abs(x - creek.x) >= creek.width / 2 ||
    Math.abs(z) <= 0.9 || Math.abs(z - creek.stones) <= 0.37;
}

export const trees = [
  [-9.05,-7.5], [-11,-7.6], [-13.55,-6.65], [-15,-6], [-17,-4], [-19,-2], [-20,1],
  [-18,3], [-15,4.8], [-13,3.5], [-11,6], [-9,4], [-16.9,0.7],
  [-6,-8], [-3,-9], [1,-8], [5,-8], [7,-5], [6,7], [-3,8], [-7,7],
  [13,-6], [15,-5], [20,-4.8], [21,2], [14.25,5.35], [13,7],
];

export const treasures = [
  { name: "Rose acorn", x: -18, z: -0.65, color: 0xff91a8 },
  { name: "Honey acorn", x: -12, z: 2, color: 0xffca59 },
  { name: "Moon acorn", x: -14.8, z: -4, color: 0x94eaff },
];

// Stable order for saved crops, with a walking lane between the two rows.
export const beds = [-1.25, 2.05].flatMap(dz => [-1.8, 1.8].map(dx => ({
  x: bloom.x + dx, z: bloom.z + dz,
}))).concat([-4.25, 4.25].map(dx => ({ x: bloom.x + dx, z: bloom.z + 0.4, unlock: "beds" })));
