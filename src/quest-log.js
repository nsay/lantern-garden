import { trailObjective } from "./trail.js";
import { hollowObjective } from "./hollow.js";
import { itemText } from "./conversation.js";
import { neighbors } from "./visits.js";

const lanternObjectives = {
  meet: "Talk to Moth by the pond in Lantern Meadow.",
  seed: "Find the seed by the pond.",
  plant: "Choose where to plant your seed.",
  water: "Water the glowflower.",
  reward: "Tell Moth the glowflower has bloomed.",
  lantern: "Find a home for your lantern.",
};

export function questEntries(quest, patch, collections) {
  const entries = [{
    title: "Moth’s lantern",
    complete: Boolean(quest.lantern),
    objective: quest.lantern ? "Placed the lantern in Lantern Meadow." : lanternObjectives[quest.stage],
    story: true,
  }];
  if (quest.lantern) {
    const { step, found, mat } = quest.picnic;
    const objectives = {
      invite: "Talk to Pip in Lantern Meadow.",
      hunt: found.some(Boolean) ? "Find the last firefly in Lantern Meadow." : "Find two fireflies in Lantern Meadow.",
      sow: "Plant the star seed the fireflies brought.",
      drink: "Water the starflower.",
      thanks: "Tell Pip the firefly guests have arrived.",
      decorate: "Choose a spot for the picnic.",
    };
    entries.push({
      title: "Pip’s picnic", complete: Boolean(mat), story: true,
      objective: mat ? "Found Pip’s fireflies and set up the picnic." : objectives[step],
    });
  }

  entries.push({ title: "A Light in the Mist", complete: patch.trail === "found", objective: trailObjective(patch.trail) });
  if (patch.trail === "found") {
    entries.push({
      title: "Moonflower Hollow",
      complete: patch.hollow.stage === "open",
      objective: hollowObjective(patch.hollow.stage),
    });
  }

  for (const person of neighbors) {
    const hearts = patch.hearts(person.id);
    entries.push({
      title: person.title,
      complete: hearts === 3,
      item: hearts === 1 ? person.crop : null,
      objective: [
        "Meet " + person.name + " in " + person.place + ".",
        patch.harvest[person.crop]
          ? "Bring a " + person.crop + " to " + person.name + " by " + person.place + "."
          : "Grow a " + person.crop + " on Bloom Isle for " + person.name + ".",
        "Open Friends to read your letter from " + person.name + ".",
        "Gave " + person.name + " a " + person.crop + " and read the thank-you letter.",
      ][hearts],
    });
  }

  for (const { name, place, prize, found, total } of collections) {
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

export function makeQuestLog(actions) {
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
      itemText(objective, entry.objective, entry.item);
      card.append(title, objective);
      if (entry.story && !entry.complete) card.append(actions);
      if (entry.complete) completedCount++;
      (entry.complete ? completed : active).append(card);
    }
    if (!completedCount || completedCount === entries.length) {
      const empty = document.createElement("p");
      empty.className = "quest-empty";
      empty.textContent = completedCount ? "You’ve finished every available quest." : "Finished quests will appear here.";
      (completedCount ? active : completed).append(empty);
    }
    completedTab.textContent = "Completed (" + completedCount + ")";
    selectCompleted(false);
  }

  return { show };
}
