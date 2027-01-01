import { advanceTrail, wick } from "./trail.js";
import { referenceText } from "./conversation.js";
import { hollowAction, hollowObjective, moonflower, moonflowerBed, moonflowerGrowMs } from "./hollow.js";
import { neighbors, advanceVisit } from "./visits.js";
import { buyItem, stock } from "./catalog.js";
import * as THREE from "three";
import { beds, elevation } from "./island.js";
import { group, mesh, oval, box, stem, shadow } from "./garden.js";
import { waterDryBeds, bloomCrops, growth, loadGarden, sellHarvest, craftRecipe } from "./harvest.js";

const key = "lantern-garden:patch-v1";
const sparkle = new THREE.OctahedronGeometry(1);
const light = new THREE.MeshBasicMaterial({ color: 0xffed91 });
const lockShackle = new THREE.TorusGeometry(0.12, 0.038, 8, 16, Math.PI);
const bedUpgrade = stock.find(item => item.id === "beds");

function makeBed(scene, { x, z }) {
  const root = group(scene, x, elevation(x), z);
  shadow(root, 0, 0, 1.18, 1);
  mesh(root, box, 0x75432f, 0, 0.11, 0, 1.42, 0.24, 1.2);
  for (const side of [-1, 1]) {
    mesh(root, box, 0xcb8151, 0, 0.15, side * 0.61, 1.55, 0.3, 0.11);
    mesh(root, box, 0xe8a562, side * 0.72, 0.15, 0, 0.11, 0.3, 1.18);
    for (const edge of [-1, 1]) {
      mesh(root, box, 0x925439, side * 0.71, 0.19, edge * 0.61, 0.17, 0.38, 0.17);
      oval(root, 0xfcd28e, side * 0.71, 0.38, edge * 0.61, 0.095, 0.035, 0.095);
    }
  }
  const contents = group(root, 0, 0.23, 0);
  let previous;
  function update(plot, now, t, locked) {
    if (locked) {
      if (previous === "locked") return;
      previous = "locked";
      for (const dx of [-0.4, 0, 0.4]) oval(contents, 0x88b967, dx, 0, 0, 0.3, 0.12, 0.54);
      const sign = group(contents, 0, 0.82, 0.34);
      mesh(sign, box, 0x915632, 0, -0.43, 0, 0.1, 0.8, 0.1);
      mesh(sign, box, 0x915632, 0, 0, 0, 0.8, 0.66, 0.12);
      mesh(sign, box, 0xffe2a1, 0, 0, 0.062, 0.7, 0.56, 0.04);
      mesh(sign, lockShackle, 0x633a32, 0, 0.035, 0.1, 1, 1, 1);
      mesh(sign, box, 0x633a32, 0, -0.07, 0.105, 0.38, 0.22, 0.05);
      oval(sign, 0xffe2a1, 0, -0.07, 0.133, 0.068, 0.082, 0.018);
      return;
    }
    const { crop, stage } = growth(plot, now);
    const next = crop ? stage + crop.id : stage;
    if (previous !== next) {
      previous = next;
      contents.clear();
      const soil = stage === "empty" || stage === "dry" ? 0x955538 : 0x5b362e;
      for (const row of [-1, 0, 1]) oval(contents, soil, row * 0.41, 0, 0, 0.25, 0.105, 0.53);
      if (stage === "empty") {
        mesh(contents, box, 0xe4ae70, 0, 0.31, 0, 0.085, 0.53, 0.08);
        mesh(contents, box, 0xffdea2, 0, 0.57, 0, 0.61, 0.45, 0.09);
        for (const side of [-1, 1]) oval(contents, 0x378253, 0.1 * side, 0.59, 0.052, 0.135, 0.072, 0.025).rotation.z = side * 0.57;
      } else {
        const height = { dry: 0.16, sprout: 0.35, bud: 0.59, ready: 0.76 }[stage];
        mesh(contents, stem, 0x427447, 0, height / 2, 0, 0.046, height, 0.046);
        for (const side of [-1, 1]) {
          oval(contents, 0x75bb54, 0.18 * side, height * 0.62 + 0.1, 0, 0.25, 0.092, 0.15).rotation.z = side * 0.54;
          if (stage === "bud" || stage === "ready") {
            oval(contents, 0x408450, side * 0.19, 0.21, 0.13, 0.31, 0.103, 0.2).rotation.z = side * 0.28;
          }
        }
        if (stage === "dry") {
          oval(contents, 0x60cfff, 0, 0.68, 0, 0.137, 0.15, 0.137);
          mesh(contents, stem, 0x60cfff, 0, 0.82, 0, 0.081, 0.18, 0.081);
          oval(contents, 0xe0ffff, -0.05, 0.74, 0.106, 0.032, 0.05, 0.024);
        }
        if (stage === "bud") oval(contents, crop.color, 0, height, 0, 0.118, 0.15, 0.118);
        if (stage === "ready") {
          const crown = group(contents, 0, height, 0);
          crown.rotation.x = -0.52;
          if (crop.id === "sunflower") {
            crown.position.y += 0.16;
            for (let i = 0; i < 14; i++) {
              const a = i * Math.PI / 7;
              oval(crown, i % 2 ? crop.color : 0xffdb4b, Math.cos(a)*0.32, Math.sin(a)*0.32, 0, 0.19, 0.088, 0.07).rotation.z = a;
            }
            oval(crown, 0x874526, 0, 0, 0.05, 0.24, 0.24, 0.11);
            for (let i = 0; i < 7; i++) oval(crown, 0xe69537, Math.cos(i*0.9)*0.14, Math.sin(i*0.9)*0.14, 0.14, 0.025, 0.025, 0.025);
          } else if (crop.id === "blueberry") {
            for (const side of [-1, 1]) oval(crown, 0x509447, side*0.14, 0.32, 0, 0.22, 0.1, 0.09).rotation.z = side*0.6;
            for (const [x,y,z] of [[-0.17,0.1,0],[0.17,0.1,0],[0,-0.14,0.14]]) {
              oval(crown, crop.color, x,y,z, 0.2,0.2,0.2);
              oval(crown, 0x353382, x,y+0.07,z+0.18, 0.068,0.052,0.027);
              oval(crown, 0xc6dfff, x-0.1,y+0.09,z+0.15, 0.033,0.033,0.025);
            }
          } else if (crop.id === "daisy") {
            for (let i = 0; i < 8; i++) {
              const a = i * Math.PI / 4;
              oval(crown, crop.color, Math.cos(a)*0.24, Math.sin(a)*0.24, 0, 0.196, 0.1, 0.085).rotation.z = a;
            }
            oval(crown, 0xffb330, 0, 0, 0.05, 0.175, 0.175, 0.112);
          } else {
            for (const side of [-1, 1]) {
              oval(crown, crop.color, side * 0.1, 0.04, 0, 0.235, 0.26, 0.254);
              oval(crown, 0x43853a, side * 0.105, 0.3, 0.03, 0.168, 0.074, 0.11).rotation.z = side * 0.44;
            }
            if (crop.id === "strawberry") {
              oval(crown, crop.color, 0, -0.111, 0, 0.245, 0.226, 0.212);
              for (const dx of [-1, 0, 1]) oval(crown, 0xffda87, dx * 0.144, Math.abs(dx)*0.126-0.085, 0.238, 0.026, 0.041, 0.03);
            }
          }
          for (const side of [-1, 1]) mesh(contents, sparkle, light, side * 0.5, 0.8, 0, 0.065, 0.135, 0.065);
        }
      }
    }
    if (stage === "ready") contents.rotation.y = 0.13 * Math.sin(t * 2);
    else contents.rotation.y = 0;
  }
  return { root, update };
}

export function makePatch(scene, { play, showPlace, saveNotice, water }) {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch { /* Start with empty beds. */ }
  const garden = loadGarden(saved);
  const { plots, harvest } = garden;
  const models = beds.map(bed => makeBed(scene, bed));
  const dialog = document.querySelector("#patch");
  const title = dialog.querySelector("h2");
  const prompt = dialog.querySelector("p");
  const options = dialog.querySelector(".patch-options");
  let active, shownStage, lastTick;

  function save(state = garden) {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      return true;
    } catch {
      saveNotice.hidden = false;
      return false;
    }
  }

  let raining = false;
  const tendMoonflower = (action, now = Date.now()) => hollowAction(garden, action, now, raining, save);
  function setRain(value) {
    raining = value;
    if (raining && waterDryBeds(plots, Date.now())) {
      save();
      if (dialog.open) show();
    }
  }

  function hit(raycaster) {
    const hit = raycaster.intersectObjects(models.map(model => model.root), true)[0];
    return hit ? models.findIndex(model => model.root.getObjectById(hit.object.id)) : -1;
  }

  function choice(text, act, iconId) {
    const button = document.createElement("button");
    if (iconId) {
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const use = document.createElementNS(icon.namespaceURI, "use");
      use.setAttribute("href", "#" + iconId);
      icon.setAttribute("aria-hidden", "true");
      icon.append(use);
      button.append(icon);
    }
    button.append(text);
    button.onclick = act;
    options.append(button);
  }

  const locked = index => beds[index].unlock && !owns(beds[index].unlock);

  function moonflowerStatus(now) {
    const { stage, readyAt, nextPickAt } = garden.hollow;
    const clearing = active === "clearing";
    const deadline = clearing ? nextPickAt : readyAt;
    const seconds = Math.max(0, Math.ceil(((deadline ?? now) - now) / 1000));
    if (clearing) return seconds
      ? { stage: "regrowing", text: "More moonflowers in " + seconds + "s." }
      : { stage: "pick", text: "A moonflower is ready to pick." };
    if (stage === "growing") return { stage, text: seconds ? "Blooming in " + seconds + "s." : "The moonflower is opening…" };
    return { stage, text: stage === "open" ? "The moonflower lit the lantern. Follow the path into the hollow." : hollowObjective(stage) };
  }

  function showMoonflowers() {
    const status = moonflowerStatus(Date.now());
    shownStage = status.stage;
    title.textContent = active === "clearing" ? "Moonflower Hollow" : "Overgrown lantern";
    referenceText(prompt, status.text);
    options.replaceChildren();
    if (status.stage === "seed") {
      choice("Plant moonflower · " + moonflowerGrowMs / 1000 + "s", () => {
        if (!tendMoonflower("plant")) return;
        play("wood");
        showMoonflowers();
      }, moonflower.id);
    } else if (status.stage === "dry") {
      choice("Water", () => {
        if (!tendMoonflower("water")) return;
        dialog.close();
        water(new THREE.Vector3(moonflowerBed.x, 0, moonflowerBed.z));
      }, "water-drop");
    } else if (status.stage === "pick") {
      choice("Pick moonflower", () => {
        if (!tendMoonflower("harvest")) return;
        play("pickup");
        dialog.close();
        showPlace("Moonflower +1");
      }, moonflower.id);
    }
  }

  let lastHollowTick;
  function tickHollow(now = Date.now()) {
    const tick = Math.floor(now / 250);
    if (lastHollowTick === tick) return false;
    lastHollowTick = tick;
    if (raining && garden.hollow.stage === "dry") tendMoonflower("water", now);
    const opened = garden.hollow.stage === "growing" && tendMoonflower("bloom", now);
    if (dialog.open && typeof active === "string") {
      const status = moonflowerStatus(now);
      if (shownStage !== status.stage) showMoonflowers();
      else if (prompt.textContent !== status.text) referenceText(prompt, status.text);
    }
    return opened;
  }

  function show() {
    if (typeof active === "string") return showMoonflowers();
    const { stage, crop, seconds } = growth(plots[active], Date.now());
    shownStage = stage;
    options.replaceChildren();
    title.textContent = crop?.name ?? "Bloom Isle";
    if (!crop) {
      if (locked(active)) {
        title.textContent = "Locked garden bed";
        prompt.textContent = "At Maple’s Market, open Garden and buy Two extra beds for " + bedUpgrade.price + " Glow Coins to unlock both side beds.";
        return;
      }
      const available = bloomCrops.filter(seed => !seed.seedCost || owns(seed.id));
      prompt.textContent = available.length < bloomCrops.length ? "Pick a seed. Find more at Maple’s Market under Garden." : "Pick a seed. You can always plant more!";
      for (const seed of available) {
        choice(seed.name + " · " + seed.seconds + "s", () => {
          plots[active] = { id: seed.id, watered: raining ? Date.now() : null };
          save();
          play("wood");
          show();
        }, seed.id);
      }
      return;
    }
    if (stage === "dry") {
      prompt.textContent = "A little water will wake this seed.";
      choice("Water", () => {
        plots[active].watered = Date.now();
        save();
        dialog.close();
        water(models[active].root.position);
      }, "water-drop");
    } else if (stage === "ready") {
      prompt.textContent = "Ready to pick!";
      choice("Harvest", () => {
        const learned = crop.id === "daisy" && !garden.planter;
        if (learned) garden.planter = "known";
        harvest[crop.id]++;
        plots[active] = null;
        save();
        play("pickup");
        dialog.close();
        showPlace(learned ? "Daisy +1 · New recipe at the workbench!" : crop.name + " +1");
      }, crop.id);
    } else {
      prompt.textContent = "Growing · " + seconds + "s to go";
    }
  }

  dialog.querySelector("#patch-close").onclick = () => dialog.close();
  function open(index) {
    active = index;
    show();
    dialog.showModal();
  }

  function animate(t) {
    const now = Date.now();
    if (dialog.open && typeof active === "number" && lastTick !== Math.floor(now / 250)) {
      const { stage, seconds } = growth(plots[active], now);
      if (stage !== shownStage) show();
      else if (seconds) {
        const text = "Growing · " + seconds + "s to go";
        if (prompt.textContent !== text) prompt.textContent = text;
      }
    }
    lastTick = Math.floor(now / 250);
    models.forEach((model, i) => model.update(plots[i], now, t, locked(i)));
  }
  function started() {
    return plots.some(Boolean) || Object.values(harvest).some(Boolean);
  }
  function sell(id, quantity) {
    return sellHarvest(garden, id, quantity, save);
  }
  const hearts = id => garden.visits[id];
  const advance = (id, action) => advanceVisit(garden, id, action, save);
  const owns = id => garden.owned.includes(id) || neighbors.some(n => n.gift.id === id && hearts(n.id) === 3);
  const buy = id => buyItem(garden, id, save);
  const craft = id => craftRecipe(garden, id, save);
  const made = id => id === wick.id ? garden.trail === "ready" : garden.crafted.includes(id);
  function recordButterfly() {
    if (garden.caughtButterfly) return true;
    if (!save({ ...garden, caughtButterfly: true })) return false;
    garden.caughtButterfly = true;
    return true;
  }
  return { setRain, dialog, harvest, craft, made, recordButterfly, tickHollow,
    acceptHollow: () => tendMoonflower("accept"),
    get hollow() { return garden.hollow; },
    get caughtButterfly() { return garden.caughtButterfly; }, get trail() { return garden.trail; },
    progressTrail: next => advanceTrail(garden, next, save), get planter() { return garden.planter; }, get coins() { return garden.coins; }, hearts, advance, owns, buy, sell, hit, open, animate, started };
}
