export const questTitles = {
  moth: "Moth’s lantern",
  pip: "Pip’s picnic",
  trail: "A Light in the Mist",
  hollow: "Moonflower Hollow",
};

export const plantingSpots = [
  { id: "pond", label: "Plant by pond", x: -1.45, z: -2.68 },
  { id: "path", label: "Plant by path", x: 1.85, z: -1.1 },
];

export const mothSpot = { x: -2.70, z: 1.57 };
export const seedSpot = { x: -0.59, z: -0.64 };

const saveKey = "lantern-garden:quest-v1";
const earlyStages = ["meet", "seed", "plant"];
const plantedStages = ["water", "reward", "lantern"];

export function loadQuest() {
  const initial = { stage: "meet", plot: null, lantern: null };
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey));
    if (earlyStages.includes(saved?.stage)) return { ...initial, stage: saved.stage };
    if (!plantedStages.includes(saved?.stage) || !plantingSpots.some(spot => spot.id === saved.plot)) return initial;

    const lantern = saved.stage === "lantern" && Number.isFinite(saved.lantern?.x) && Number.isFinite(saved.lantern?.z)
      ? { x: saved.lantern.x, z: saved.lantern.z }
      : null;
    return { stage: saved.stage, plot: saved.plot, lantern, picnic: readPicnic(saved.picnic) };
  } catch {
    return initial;
  }
}

export function saveQuest(quest) {
  try {
    localStorage.setItem(saveKey, JSON.stringify(quest));
    return true;
  } catch {
    return false;
  }
}

export const pipSpot = { x: 2.65, z: 1.56 };
export const fireflySpots = [{ x: -3.45, z: 2.97 }, { x: 2.75, z: -2.0 }];
export const petalColors = [0xffcd9b, 0xff94cb, 0x8de9ff, 0xc79eff];

export function readPicnic(saved) {
  const steps = ["invite", "hunt", "sow", "drink", "thanks", "decorate"];
  const step = steps.includes(saved?.step) ? saved.step : "invite";
  const found = fireflySpots.map((_, i) => saved?.found?.[i] === true);
  const colors = [0, 1].map((fallback, i) => {
    const index = saved?.colors?.[i];
    return Number.isInteger(index) && petalColors[index] ? index : fallback;
  });
  const mat = saved?.mat;
  return {
    step, found, colors,
    mat: step === "decorate" && Number.isFinite(mat?.x) && Number.isFinite(mat?.z)
      ? { x: mat.x, z: mat.z } : null,
  };
}
