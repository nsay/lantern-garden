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
    return { stage: saved.stage, plot: saved.plot, lantern };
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
