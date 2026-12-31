import { hollowLane, hollowRegion, hollowTrees, moonflowerBed, moonflowerPatch, inHollow, onHollowPath } from "./hollow.js";
import { grove, groveTrees, trailLamp } from "./trail.js";
import { neighbors } from "./visits.js";
import * as THREE from "three";
import { island, market, crossing, trees, beds, bloom, doorway, gardenBridge, bridgeX, onBloom, workbench } from "./island.js";
import { pond } from "./garden.js";

const obstacles = [
  ...neighbors.map(n => [n.x, n.z, 0.52]),
  [market.x - 0.3, market.z + 1.06, 0.67],
  ...trees.map(([x, z]) => [x, z, 0.62]),
  [-6.0, -3.35, 0.60], [-4.7, -4.65, 0.72], [-2.35, -4.8, 0.66],
  [-0.1, -5.2, 0.60], [2.3, -4.95, 0.62], [4.85, -3.7, 0.76],
  [6.6, -2.2, 0.58], [-6.2, 2.15, 0.64], [6.55, 2.0, 0.58],
  [-2.18, 2.68, 0.36], [3.08, -2.7, 0.36], [4.65, 1.5, 1.0],
];

let unlocked = false;
export function setTrailOpen(value) {
  unlocked = value;
}

let hollowUnlocked = false;
export function setHollowOpen(value) {
  hollowUnlocked = value;
}

export function canWalk(x, z, open = unlocked, hollowOpen = hollowUnlocked) {
  if (z < -10) {
    if (Math.hypot(x - trailLamp.x, z - trailLamp.z) < 0.42) return false;
    if (open && x >= 5.8 && x <= 8.1 && z >= -17 && z < -11) return true;
    if (open && Math.hypot(x - moonflowerBed.x, z - moonflowerBed.z) < 0.57) return false;
    if (open && hollowOpen && (onHollowPath(x, z, 0.16) || inHollow(x, z, 0.4))) {
      return Math.hypot(x - moonflowerPatch.x, z - moonflowerPatch.z) >= 0.54 &&
        !hollowTrees.some(tree => Math.hypot(x - tree.x, z - tree.z) < 0.26 + tree.size * 0.14);
    }
    if (open && x >= hollowLane.left && Math.abs(z - hollowLane.center) < hollowLane.halfWidth) return false;
    if (open && ((x - grove.x) / (grove.rx - 0.4)) ** 2 + ((z - grove.z) / (grove.rz - 0.4)) ** 2 < 1) {
      if ((x < 14 && z < -21.7) || Math.hypot((x - 10) / 2.55, (z + 20.4) / 2.12) < 1 ||
          groveTrees.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 0.48)) return false;
      return Math.abs(x - 10) >= 1.6 || Math.abs(z + 16.8) <= 0.68;
    }
  }
  if (Math.abs(x - market.x) < 1.88 && Math.abs(z - market.z) < 1.04) return false;
  if (x > 16 && beds.some(bed => Math.abs(x - bed.x) < 0.88 && Math.abs(z - bed.z) < 0.81)) return false;
  if (Math.abs(x - workbench.x) < workbench.width / 2 + 0.16 &&
      Math.abs(z - workbench.z) < workbench.depth / 2 + 0.16) return false;
  if (onBloom(x, z, 0.39)) return true;
  if (Math.abs(x - bridgeX(z)) <= gardenBridge.halfWidth - 0.22 &&
      z >= gardenBridge.start && z <= gardenBridge.end) return true;
  if (Math.abs(x - doorway.x) < 2.44 && z < doorway.z + 0.32 && z > doorway.z - 3.5) return false;
  return crossing(x, z) && (x / (island.x - 0.39)) ** 2 + (z / (island.z - 0.39)) ** 2 <= 1 &&
    ((x - pond.x) / (pond.width + 0.28)) ** 2 + ((z - pond.z) / (pond.depth + 0.27)) ** 2 >= 1 &&
    !obstacles.some(([ox, oz, radius]) => (x - ox) ** 2 + (z - oz) ** 2 < radius ** 2);
}

function clearLine(from, to, open = unlocked, hollowOpen = hollowUnlocked) {
  const steps = Math.ceil(from.distanceTo(to) / 0.14);
  for (let step = 1; step <= steps; step++) {
    const progress = step / steps;
    if (!canWalk(THREE.MathUtils.lerp(from.x, to.x, progress), THREE.MathUtils.lerp(from.z, to.z, progress), open, hollowOpen)) return false;
  }
  return true;
}

const spacing = 0.4;
// Cover both the northern trail and the southern beds on the same grid.
const minX = -23.2;
const minZ = -25.2;
const columns = Math.ceil((Math.max(island.x, bloom.x + bloom.rx, hollowRegion.x + hollowRegion.rx) - minX) / spacing) + 1;
const rows = Math.ceil((Math.max(island.z, bloom.z + bloom.rz) - minZ) / spacing) + 1;
const nodes = Array.from({ length: columns * rows }, (_, index) => {
  const x = minX + (index % columns) * spacing;
  const z = minZ + Math.floor(index / columns) * spacing;
  return canWalk(x, z, true, true) ? new THREE.Vector3(x, 0, z) : null;
});

const offsets = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
const links = nodes.map((point, index) => {
  if (!point) return [];
  const col = index % columns;
  const row = Math.floor(index / columns);
  return offsets.flatMap(([dx, dz]) => {
    const x = col + dx;
    const z = row + dz;
    const neighbor = z * columns + x;
    return x >= 0 && x < columns && z >= 0 && z < rows &&
      nodes[neighbor] && clearLine(point, nodes[neighbor], true, true) ? [neighbor] : [];
  });
});

function closestNode(point) {
  let best = -1;
  let distance = Infinity;
  for (let i = 0; i < nodes.length; i++) {
    if (!nodes[i]) continue;
    const candidate = nodes[i].distanceToSquared(point);
    if (candidate < distance && clearLine(point, nodes[i])) {
      best = i;
      distance = candidate;
    }
  }
  return best;
}

export function findRoute(from, to) {
  if (!canWalk(to.x, to.z)) return [];
  if (clearLine(from, to)) return [to.clone()];

  const start = closestNode(from);
  const end = closestNode(to);
  if (start < 0 || end < 0) return [];
  const queue = [start];
  const parents = new Map([[start, null]]);
  for (let i = 0; i < queue.length && !parents.has(end); i++) {
    for (const neighbor of links[queue[i]]) {
      if (parents.has(neighbor)) continue;
      if (nodes[neighbor].z < -10 && !clearLine(nodes[queue[i]], nodes[neighbor])) continue;
      parents.set(neighbor, queue[i]);
      queue.push(neighbor);
    }
  }
  if (!parents.has(end)) return [];

  const route = [to.clone()];
  for (let node = end; node !== null; node = parents.get(node)) route.push(nodes[node]);
  route.reverse();
  const shortcuts = [];
  let anchor = from;
  for (let i = 0; i < route.length; i++) {
    while (i + 1 < route.length && clearLine(anchor, route[i + 1])) i++;
    anchor = route[i];
    shortcuts.push(anchor);
  }
  return shortcuts;
}
