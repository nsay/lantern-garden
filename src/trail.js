export const grove = { name: "Waterfall Grove", x: 12, z: -19, rx: 8, rz: 5.8 };
export const groveTrees = [[4.9, -19.2], [5.6, -21.3], [6.65, -22.25], [14.25, -22.35],
  [16.4, -22], [18.35, -20.45], [16, -14.9], [5.7, -16.2]];
export const trailLamp = { x: 6.45, z: -11.45 };
export const mistdrop = { x: 12.35, z: -18.5 };
export const wick = { id: "lantern-wick", name: "Lantern wick", ingredients: { daisy: 2, peach: 1 } };
export const trailOpen = stage => stage === "lit" || stage === "found";

export function advanceTrail(garden, next, persist) {
  const transition = { waiting: "accepted", ready: "lit", lit: "found" };
  if (!next || transition[garden.trail] !== next) return false;
  if (!persist({ ...garden, trail: next })) return false;
  garden.trail = next;
  return true;
}

export function trailObjective(stage) {
  return {
    waiting: "Talk to Lark at Moonbeam Creek about the mist.",
    accepted: "Craft a lantern wick at the Bloom Isle workbench with 2 daisies and 1 peach.",
    ready: "Follow the west bank north from Lark. Light the trail lantern.",
    lit: "Cross the wooden bridge in Waterfall Grove and find the Mistdrop.",
    found: "Lit the trail and found the Mistdrop by the falls.",
  }[stage];
}
