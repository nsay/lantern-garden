import { questTitles } from "./quest.js";
import { trailObjective } from "./trail.js";
import { hollowObjective } from "./hollow.js";
import { referenceText } from "./conversation.js";
import { neighbors } from "./visits.js";

const lanternObjectives = {
  seed: "Find the seed by the pond.",
  plant: "Choose where to plant your seed.",
  water: "Water the glowflower.",
  reward: "Tell Moth the glowflower has bloomed.",
  lantern: "Find a home for your lantern.",
};

export function questEntries(quest, patch, collections) {
  const entries = [];
  if (quest.stage !== "meet") entries.push({
    title: questTitles.moth,
    complete: Boolean(quest.lantern),
    objective: quest.lantern ? "Placed the lantern in Lantern Meadow." : lanternObjectives[quest.stage],
  });
  if (quest.lantern && quest.picnic.step !== "invite") {
    const { step, found, mat } = quest.picnic;
    const objectives = {
      hunt: found.some(Boolean) ? "Find the last firefly in Lantern Meadow." : "Find two fireflies in Lantern Meadow.",
      sow: "Plant the star seed the fireflies brought.",
      drink: "Water the starflower.",
      thanks: "Tell Pip the firefly guests have arrived.",
      decorate: "Choose a spot for the picnic.",
    };
    entries.push({
      title: questTitles.pip, complete: Boolean(mat),
      objective: mat ? "Found Pip’s fireflies and set up the picnic." : objectives[step],
    });
  }

  if (patch.trail !== "waiting") {
    entries.push({ title: questTitles.trail, complete: patch.trail === "found", objective: trailObjective(patch.trail) });
  }
  if (patch.trail === "found" && patch.hollow.stage !== "waiting") {
    entries.push({
      title: questTitles.hollow,
      complete: patch.hollow.stage === "open",
      objective: hollowObjective(patch.hollow.stage),
    });
  }

  for (const person of neighbors) {
    const hearts = patch.hearts(person.id);
    if (hearts === 0) continue;
    entries.push({
      title: person.title,
      complete: hearts === 3,
      objective: [
        patch.harvest[person.crop]
          ? "Bring a " + person.crop + " to " + person.name + " by " + person.place + "."
          : "Grow a " + person.crop + " on Bloom Isle for " + person.name + ".",
        "Open Friends to read your letter from " + person.name + ".",
        "Gave " + person.name + " a " + person.crop + " and read the thank-you letter.",
      ][hearts - 1],
    });
  }

  for (const { name, place, prize, found, total } of collections) {
    if (found === 0) continue;
    const complete = found === total;
    entries.push({
      title: name + " collection",
      complete,
      objective: complete
        ? "Found all " + total + " and unlocked the " + prize.toLowerCase() + "."
        : "Find " + name.toLowerCase() + " in " + place + " to earn the " + prize.toLowerCase() + ". " + found + "/" + total + " found.",
    });
  }
  return entries;
}

export function makeQuestLog() {
  const active = document.querySelector("#quests-active");
  const completed = document.querySelector("#quests-completed");
  const [activeTab, completedTab] = document.querySelectorAll("#quests .menu-tabs button");
  const outsideTip = document.querySelector("#outside-tip");

  function selectCompleted(showCompleted) {
    active.inert = showCompleted;
    completed.inert = !showCompleted;
    activeTab.setAttribute("aria-pressed", String(!showCompleted));
    completedTab.setAttribute("aria-pressed", String(showCompleted));
    (showCompleted ? completed : active).scrollTop = 0;
  }

  activeTab.onclick = () => selectCompleted(false);
  completedTab.onclick = () => selectCompleted(true);

  function show(entries) {
    active.replaceChildren(outsideTip);
    completed.replaceChildren();
    let completedCount = 0;
    for (const entry of entries) {
      const card = document.createElement("article");
      const title = document.createElement("h3");
      title.textContent = entry.title;
      const objective = document.createElement("p");
      referenceText(objective, entry.objective);
      card.append(title, objective);
      if (entry.complete) completedCount++;
      (entry.complete ? completed : active).append(card);
    }
    if (completedCount === entries.length) {
      const empty = document.createElement("p");
      empty.className = "quest-empty";
      const badge = document.createElement("span");
      badge.className = "quest-hint-badge";
      badge.setAttribute("role", "img");
      badge.setAttribute("aria-label", "quest marker");
      badge.textContent = "!";
      empty.append("No quests in progress. Look for a ", badge, " above a friend with a new quest.");
      active.append(empty);
    }
    if (!completedCount) {
      const empty = document.createElement("p");
      empty.className = "quest-empty";
      empty.textContent = "Finished quests will appear here.";
      completed.append(empty);
    }
    completedTab.textContent = "Completed (" + completedCount + ")";
    selectCompleted(false);
  }

  return { show };
}
