import { dailyWeather, makeRain } from "./weather.js";
import { catchRadius, makeGroveButterfly } from "./butterfly.js";
import { makeGrove } from "./grove.js";
import { makeHollow } from "./hollow-scene.js";
import { hollowObjective, hollowRegion, moonflowerBed, moonflowerPatch } from "./hollow.js";
import { grove, trailOpen, trailObjective } from "./trail.js";
import { recipes } from "./recipes.js";
import { makeWorkbench } from "./crafting.js";
import { makeQuestLog, questEntries } from "./quest-log.js";
import { makeConversation, referenceText } from "./conversation.js";
import { makeMarket } from "./market.js";
import { bindGamepad, neighbor } from "./gamepad.js";
import { makePatch } from "./patch.js";
import { makeWardrobe } from "./wardrobe.js";
import { makePlayer } from "./gardener.js";
import { drawMap } from "./map.js";
import { makeAudio } from "./audio.js";
import { larkQuestOffer, makeNeighbors } from "./neighbors.js";
import { makeFriends } from "./friends.js";
import { makeBackpack } from "./backpack.js";
import { bindControls, slide } from "./controls.js";
import * as THREE from "three";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource-variable/fraunces/wght.css";
import "./style.css";
import { makeCottage, makeRoom, roomWalkable } from "./cottage.js";
import { beds, bloom, market, doorway, areaAt, destinations, elevation } from "./island.js";
import { pond, makeIsland, makeFirefly, makePip, makePicnic, makeFlower, makeGarden, makeGiftLantern, makeMoth, makePlantingSpot, makeSeed, makeSparks } from "./garden.js";
import { questTitles, readPicnic, pipSpot, fireflySpots, petalColors, loadQuest, mothSpot, plantingSpots, saveQuest, seedSpot } from "./quest.js";
import { canWalk, findRoute, setHollowOpen, setTrailOpen } from "./walking.js";

const canvas = document.querySelector("#garden");
const message = document.querySelector("#message");
const action = document.querySelector("#action");
const saveNotice = document.querySelector("#save-notice");

function startGame() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (error) {
    message.textContent = "This browser couldn’t open the 3D garden.";
    console.error(error);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffecd2, 0x647287, 2.2));
  const sun = new THREE.DirectionalLight(0xffd5a8, 2.0);
  sun.position.set(-5, 11, 5);
  scene.add(sun);
  const dusk = new THREE.DirectionalLight(0x91b6fb, 1.35);
  dusk.position.set(4, 8, -8);
  scene.add(dusk);

  const ripples = makeGarden(scene);
  const landscape = makeIsland(scene);
  const house = makeCottage(scene);
  const room = makeRoom();
  const play = makeAudio(saveNotice);
  let inside = false;
  let selected = null;
  let pendingCraft = null;
  const flowers = [makeFlower(scene), makeFlower(scene)];
  const pip = makePip(scene, pipSpot);
  const bugs = fireflySpots.map(spot => makeFirefly(scene, spot));
  const blanket = makePicnic(scene);
  const sky = document.querySelector("#sky");
  const hemisphere = scene.children[0];
  sky.addEventListener("click", () => {
    const night = canvas.parentElement.classList.toggle("night");
    sky.querySelector("span").textContent = night ? "Day Time" : "Night Time";
    sky.querySelector("use").setAttribute("href", night ? "#day-sky-icon" : "#night-sky-icon");
    menu.close();
    updateLighting();
  });

  let raining = false;
  function updateLighting() {
    const night = canvas.parentElement.classList.contains("night");
    sun.intensity = raining ? (night ? 0.2 : 0.85) : (night ? 0.35 : 2);
    dusk.intensity = night ? 2.2 : 1.35;
    hemisphere.intensity = night ? 0.55 : 2.2;
    hemisphere.color.setHex(raining ? (night ? 0x8298da : 0xbcd6ed) : (night ? 0x96adff : 0xffecd2));
  }
  const moth = makeMoth(scene, mothSpot);
  const seed = makeSeed(scene, seedSpot);
  const plotRings = plantingSpots.map(spot => makePlantingSpot(scene, spot));
  const lantern = makeGiftLantern(scene);
  const player = makePlayer(scene);
  const change = document.querySelector("#change");
  player.root.position.set(-0.95, 0, 2.85);
  const sparks = makeSparks(scene);
  const camera = new THREE.OrthographicCamera(-8, 8, 5, -5, 0.1, 120);
  const cameraOffset = new THREE.Vector3(2.15, 11.8, 13.8);
  const cameraTarget = new THREE.Vector3(0.0, 0.38, 0.18);
  const softFollow = cameraTarget.clone();
  const raycaster = new THREE.Raycaster();
  const cursor = new THREE.Vector2();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0));
  const tapped = new THREE.Vector3();
  const projected = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const approach = new THREE.Vector3();
  const projectedTarget = new THREE.Vector3();
  const area = document.querySelector("#area");
  const leave = document.querySelector("#leave");
  const theme = document.querySelector("#theme");
  const closeMenu = document.querySelector("#close");
  const quest = loadQuest();
  const pack = makeBackpack(scene, landscape.acorns, saveNotice);
  if (!room.unlock(pack.count)) saveNotice.hidden = false;
  let region = destinations[0];
  let traveling = null;
  const menu = document.querySelector("#menu");
  const lesson = document.querySelector("#lesson");
  const hint = document.querySelector("#hint");
  const wateringIcon = hint.querySelector("#watering-icon");
  const bedHint = hint.querySelector("#bed-hint");
  const questLog = makeQuestLog();
  const placeName = document.querySelector("#place");
  let placeTimer;
  let hintTimer;
  let lastHint;
  function showPlace(name) {
    clearTimeout(placeTimer);
    placeName.textContent = name;
    placeTimer = setTimeout(() => { placeName.textContent = ""; }, 2200);
  }
  try {
    lesson.hidden = localStorage.getItem("lantern-garden:drag") === "seen";
  } catch {
    lesson.hidden = false;
  }
  function finishLesson() {
    if (lesson.dataset.finished) return;
    lesson.dataset.finished = "true";
    lesson.hidden = true;
    try {
      localStorage.setItem("lantern-garden:drag", "seen");
    } catch {
      // The gesture still works without storage.
    }
  }
  setTimeout(() => { lesson.hidden = true; }, 7500);
  const shortcuts = document.querySelector("#shortcuts");
  for (const button of shortcuts.querySelectorAll("button")) {
    button.onclick = () => openMenu(button.dataset.panel);
  }

  function showFriends() {
    const list = document.querySelector("#neighbors");
    list.replaceChildren();
    for (const id of ["moth", "pip", ...residents.map(n => n.id)]) {
      const person = residents.find(n => n.id === id);
      const target = targets.find(item => item.kind === id);
      const name = person?.name ?? (id === "moth" ? "Moth" : "Pip");
      const canTalk = !inside && (person || available(target));
      const awaitingPip = id === "pip" && !pip.visible;
      const row = document.createElement(canTalk ? "button" : "div");
      row.classList.toggle("friend-not-arrived", awaitingPip);
      const portrait = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const face = document.createElementNS(portrait.namespaceURI, "use");
      face.setAttribute("href", "#" + id + "-face");
      portrait.setAttribute("aria-hidden", "true");
      portrait.append(face);
      const hearts = document.createElement("span");
      hearts.className = "hearts";
      hearts.textContent = person ? "♥".repeat(patch.hearts(id)) + "♡".repeat(3 - patch.hearts(id)) : friends.hearts(id);
      hearts.setAttribute("aria-hidden", "true");
      const questAvailable = hasQuestOffer(id);
      const heartCount = hearts.textContent.split("♥").length - 1;
      row.setAttribute("aria-description", awaitingPip ? "Pip hasn’t arrived yet." :
        (questAvailable ? "New quest available. " : "") + heartCount + " of 3 hearts");
      row.append(portrait, name, hearts);
      if (questAvailable) {
        const badge = document.createElement("span");
        badge.className = "friend-quest-badge";
        badge.textContent = "!";
        badge.setAttribute("aria-hidden", "true");
        row.append(badge);
      }
      if (canTalk) {
        const talk = document.createElement("span");
        talk.className = "talk";
        talk.textContent = "Talk";
        row.append(talk);
        row.setAttribute("aria-label", "Talk to " + name);
        row.onclick = person ? () => visitNeighbor(person) : () => {
          menu.close();
          approachTarget(target);
        };
      }
      list.append(row);
    }
    const mail = document.querySelector("#letters");
    mail.replaceChildren();
    for (const person of residents) {
      const hearts = patch.hearts(person.id);
      if (!hasLetter(person)) continue;
      const button = document.createElement("button");
      const unread = hearts === 2;
      referenceText(button, (unread ? "✉ New letter from " : "✉ Letter from ") + person.name);
      button.onclick = () => { menu.close(); visit(person, true); };
      mail.append(button);
    }
  }

  const settingsOptions = document.querySelector("#settings-options");
  const controlsGuide = document.querySelector("#controls-guide");
  const controlsButton = document.querySelector("#open-controls");
  const panelTitle = document.querySelector("#panel-title");

  function showControls(show) {
    controlsGuide.hidden = !show;
    settingsOptions.hidden = show;
    closeMenu.textContent = show ? "Back to settings" : inside ? "Back to room" : "Back to garden";
    if (menu.open) {
      panelTitle.textContent = show ? "Controls" : "Settings";
      (show ? panelTitle : controlsButton).focus({ preventScroll: true });
      menu.scrollTop = 0;
    }
  }

  function backFromMenu() {
    if (!controlsGuide.hidden) showControls(false);
    else menu.close();
  }

  controlsButton.onclick = () => showControls(true);

  const resetDialog = document.querySelector("#reset-character");
  const resetButton = document.querySelector("#open-reset");
  const resetError = document.querySelector("#reset-error");
  resetButton.onclick = () => {
    resetError.hidden = true;
    resetDialog.showModal();
  };
  document.querySelector("#cancel-reset").onclick = () => resetDialog.close();
  resetDialog.addEventListener("close", () => resetButton.focus());
  document.querySelector("#confirm-reset").onclick = () => {
    try {
      const saveKeys = Object.keys(localStorage).filter(key =>
        key.startsWith("lantern-garden:") && key !== "lantern-garden:audio" && !key.startsWith("lantern-garden:pad:")
      );
      for (const key of saveKeys) localStorage.removeItem(key);
      window.location.reload();
    } catch {
      resetError.hidden = false;
    }
  };

  function openMenu(panel = "map") {
    if (menu.open) return backFromMenu();
    if (placing || visitDialog.open || selected !== null || wateringSince !== null) return;
    finishLesson();
    stopWalking();
    updateGuide();
    for (const section of menu.querySelectorAll("section")) section.hidden = section.id !== panel;
    const shortcut = shortcuts.querySelector('[data-panel="' + panel + '"]');
    showControls(false);
    panelTitle.textContent = shortcut.textContent.trim();
    panelTitle.toggleAttribute("autofocus", panel === "friends");
    document.querySelector("#pack-wallet").hidden = panel !== "pack";
    if (panel === "pack") pack.showInventory(patch.harvest, patch.coins, patch.trail === "found", patch.caughtButterfly);
    if (panel === "friends") showFriends();
    if (panel === "quests") questLog.show(questEntries(quest, patch, pack.collectionProgress()));
    if (panel === "map") drawMap(inside ? doorway : player.root.position, pip.visible, wardrobe.mapProfile(),
      trailOpen(patch.trail), patch.hollow.stage === "open");
    menu.showModal();
    menu.scrollTop = 0;
  }
  closeMenu.onclick = backFromMenu;
  menu.addEventListener("click", event => {
    if (event.target === menu) menu.close();
  });
  if (quest.lantern && !canPlaceLantern(quest.lantern)) quest.lantern = null;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  quest.picnic ??= readPicnic();
  const picnic = quest.picnic;
  if (picnic.mat && !canSetMat(picnic.mat)) picnic.mat = null;
  const friends = makeFriends(moth, pip, pack, saveNotice, play);
  let flower = flowers[0];
  let flowerPosition = flower.plant.position;
  let viewportWidth = 0;
  let viewportHeight = 0;
  let waypoints = [];
  let arrival = null;
  let placing = false;
  let invalidSpot = false;
  let time = 0;
  let wateringSince = null;
  let bloomSince = null;
  let wateringBed = null;
  const patch = makePatch(scene, { play, showPlace, saveNotice, water(position) {
    wateringBed = position;
    waterFlower();
  } });

  const animateRain = makeRain(scene, pond);
  const weatherButtons = document.querySelectorAll("[data-weather]");
  let weatherOverride;
  let lastDay;
  function updateWeather(force = false) {
    const date = new Date();
    const day = date.toDateString();
    if (!force && day === lastDay) return;
    lastDay = day;
    const weather = weatherOverride ?? dailyWeather(date);
    raining = weather === "rain";
    for (const button of weatherButtons) {
      button.setAttribute("aria-pressed", button.dataset.weather === weather);
    }
    updateLighting();
    patch.setRain(raining);
  }
  for (const button of weatherButtons) {
    button.onclick = () => {
      weatherOverride = button.dataset.weather;
      updateWeather(true);
    };
  }
  updateWeather();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateWeather();
  });
  setInterval(updateWeather, 1000);

  const falls = makeGrove(scene, patch);
  const hollow = makeHollow(scene);
  patch.tickHollow();
  setHollowOpen(patch.hollow.stage === "open");
  const hollowTargets = [
    { id: "lantern", label: "Overgrown lantern", model: hollow.entrance, spot: moonflowerBed },
    { id: "clearing", label: "Moonflower patch", model: hollow.harvest, spot: moonflowerPatch },
  ];
  function hollowTargetAvailable(target) {
    return target.id === "lantern" ? trailOpen(patch.trail) : patch.hollow.stage === "open";
  }
  function approachMoonflowers(target) {
    const { model, spot, id } = target;
    stopWalking();
    const open = () => {
      face(model.position);
      patch.open(id);
    };
    if (player.root.position.distanceTo(model.position) <= 1.8) open();
    else walkTo(new THREE.Vector3(spot.approachX, 0, spot.approachZ), open);
  }
  const butterfly = makeGroveButterfly(scene);
  function nearButterfly() {
    const playerPos = player.root.position;
    const spot = butterfly.root.position;
    return butterfly.visible && Math.hypot(playerPos.x - spot.x, playerPos.z - spot.z) <= catchRadius;
  }
  function tryButterfly() {
    if (!butterfly.visible) return;
    if (!butterfly.resting) return showPlace("It’ll land on another flower soon.");
    if (!nearButterfly()) {
      const spot = butterfly.root.position.clone();
      spot.y = 0;
      walkTo(spot, () => {
        if (nearButterfly() && butterfly.resting) tryButterfly();
        else showPlace("It’ll land on another flower soon.");
      });
      return;
    }
    stopWalking();
    const firstCatch = !patch.caughtButterfly;
    if (!patch.recordButterfly()) return;
    butterfly.release();
    play("pickup");
    showPlace(firstCatch ? "Goldenwing butterfly found!" : "You caught and released a Goldenwing!");
  }
  setTrailOpen(trailOpen(patch.trail));
  function useLamp() {
    stopWalking();
    const light = () => {
      face(falls.lamp.position);
      if (patch.trail !== "ready") return showPlace(trailObjective(patch.trail));
      if (!patch.progressTrail("lit")) return;
      setTrailOpen(true);
      play("pickup");
      showPlace("Waterfall Grove is open!");
    };
    if (player.root.position.distanceTo(falls.lamp.position) < 1.8) light();
    else walkTo(new THREE.Vector3(7.15, 0, -10.65), light);
  }
  function seekDrop() {
    walkTo(falls.drop.position);
  }

  const workbench = makeWorkbench(scene, patch, play, id => room.craftedIndex(id) >= 0);
  const benchPosition = workbench.root.position;
  const benchApproach = new THREE.Vector3(benchPosition.x + 1.08, 0, benchPosition.z - 0.69);
  function useWorkbench() {
    finishLesson();
    stopWalking();
    const open = () => {
      face(benchPosition);
      play("wood");
      workbench.open();
    };
    if (player.root.position.distanceTo(benchPosition) <= 1.75) open();
    else walkTo(benchApproach, open);
  }

  const wardrobe = makeWardrobe(player, patch.owns);
  const conversation = makeConversation();
  const visitDialog = conversation.dialog;
  visitDialog.addEventListener("close", () => {
    if (visitDialog.classList.contains("letter") && !wardrobe.dialog.open) openMenu("friends");
  });
  const { residents, visit, hasLetter } = makeNeighbors(scene, patch, play, wardrobe, conversation);
  function visitNeighbor(person) {
    menu.close();
    stopWalking();
    const open = () => {
      face(person.root.position);
      visit(person);
    };
    if (player.root.position.distanceTo(person.root.position) < 1.55) open();
    else walkTo(new THREE.Vector3(person.x - 0.85, 0, person.z + 0.8), open);
  }
  const shop = makeMarket(scene, patch, play, wardrobe.open);
  const stars = document.querySelector("#stars");
  function refreshLights() {
    stars.hidden = !inside || !patch.owns("stars");
    room.lights.visible = patch.owns("stars") && room.state.lights !== false;
    stars.textContent = room.lights.visible ? "Hide star lights" : "Show star lights";
  }
  stars.onclick = () => {
    room.state.lights = !room.lights.visible;
    refreshLights();
    saveNotice.hidden = room.save();
    menu.close();
  };
  const counter = new THREE.Vector3(market.x - 0.3, 0, market.z + 1.06);
  function visitMarket() {
    stopWalking();
    const open = () => {
      face(counter);
      shop.open();
    };
    if (player.root.position.distanceTo(counter) <= 1.6) open();
    else walkTo(new THREE.Vector3(market.x, 0, market.z + 2.14), open);
  }
  window.addEventListener("keydown", event => {
    if (event.code !== "KeyE" || event.repeat || event.ctrlKey || event.altKey || event.metaKey ||
        document.querySelector("dialog[open]") || inside || placing || wateringSince !== null) return;
    const flowerTarget = hollowTargets.find(target => hollowTargetAvailable(target) &&
      player.root.position.distanceTo(target.model.position) <= 1.8);
    if (flowerTarget) return approachMoonflowers(flowerTarget);
    if (nearButterfly()) return tryButterfly();
    if (player.root.position.distanceTo(falls.lamp.position) < 2.3) return useLamp();
    if (falls.drop.visible && player.root.position.distanceTo(falls.drop.position) < 2) return seekDrop();
    const person = residents.find(n => player.root.position.distanceTo(n.root.position) <= 2.25);
    if (person) return visitNeighbor(person);
    if (player.root.position.distanceTo(counter) <= 2.65) return visitMarket();
    if (player.root.position.distanceTo(benchPosition) <= 2.2) useWorkbench();
  });

  const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xffde9c, transparent: true, depthWrite: false });
  const marker = new THREE.Mesh(new THREE.RingGeometry(0.19, 0.228, 32).rotateX(-Math.PI / 2), ringMaterial);
  marker.visible = false;
  scene.add(marker);
  let markerStart = 0;

  const dropGeometry = new THREE.SphereGeometry(0.068, 8, 6);
  const dropMaterial = new THREE.MeshBasicMaterial({ color: 0x9ce3e9 });
  const drops = Array.from({ length: 12 }, () => {
    const drop = new THREE.Mesh(dropGeometry, dropMaterial);
    drop.visible = false;
    scene.add(drop);
    return drop;
  });

  function resize() {
    viewportWidth = canvas.clientWidth;
    viewportHeight = canvas.clientHeight;
    if (!viewportWidth || !viewportHeight) return;
    const aspect = viewportWidth / viewportHeight;
    const halfHeight = inside ? Math.max(4.02, 4.7 / aspect) : Math.max(3.45, 4.38 / aspect);
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(viewportWidth, viewportHeight, false);
  }

  const mothPosition = new THREE.Vector3(mothSpot.x, 0, mothSpot.z);
  const seedPosition = new THREE.Vector3(seedSpot.x, 0, seedSpot.z);
  function currentStep() {
    return quest.lantern ? picnic.step : quest.stage;
  }

  function hasQuestOffer(id) {
    if (id === "moth") return currentStep() === "meet";
    if (id === "pip") return currentStep() === "invite";
    return patch.hearts(id) === 0 || (id === "lark" && larkQuestOffer(patch) !== null);
  }

  function advance(step) {
    picnic.step = step;
    updateQuest({});
  }

  function talkToPip() {
    const invite = picnic.step === "invite";
    conversation.show({
      id: "pip", name: "Pip", hearts: friends.level("pip"),
      questTitle: invite ? questTitles.pip : null,
      text: invite ? "My picnic guests got lost! Can you find two little fireflies?" :
        "Two flowers, two fireflies, and just enough berries for us! This picnic is yours.",
      button: invite ? "Let’s look!" : "Set up the picnic",
      accept() {
        visitDialog.close();
        advance(invite ? "hunt" : "decorate");
        if (!invite) beginPlacement("mat");
      },
    });
  }

  function chat(id, turn = friends.talk(id)) {
    const { name, text, button, next } = turn;
    conversation.show({
      id, name, text, hearts: friends.level(id),
      button: next ? button : null,
      dismiss: next ? "Maybe later" : button,
      accept() {
        const reply = next();
        lastHint = null;
        updateGuide();
        chat(id, reply);
      },
    });
  }

  const targets = [
    createTarget("pip", "Talk to Pip", new THREE.Vector3(pipSpot.x, 0, pipSpot.z), 1.28, ["invite", "thanks"], talkToPip),
    ...fireflySpots.map(({ x, z }, i) => createTarget("bug", "Firefly", new THREE.Vector3(x, 0, z), 1.25, ["hunt"], () => {
      picnic.found[i] = true;
      play("pickup");
      advance(picnic.found.every(Boolean) ? "sow" : "hunt");
    }, i)),
    createTarget("sow", "Plant star seed", flowers[1].plant.position, 0.45, ["sow"], () => advance("drink")),
    createTarget("flower", "Starflower", flowers[1].plant.position, 1.59, ["drink"], waterFlower),
    createTarget("moth", "Talk to Moth", mothPosition, 1.55, ["meet", "reward"], talkToMoth),
    createTarget("seed", "Pick up seed", seedPosition, 0.82, ["seed"], () => {
      updateQuest({ stage: "plant" });
      play("pickup");
    }),
    ...plantingSpots.map(spot => createTarget("plot", spot.label, new THREE.Vector3(spot.x, 0, spot.z), 0.45, ["plant"], () => {
      updateQuest({ stage: "water", plot: spot.id });
    })),
    createTarget("flower", "Glowflower", flowerPosition, 1.59, ["water"], waterFlower),
  ];

  function createTarget(kind, name, position, height, stages, interact, index) {
    return { kind, name, position, height, stages, interact, index };
  }

  function canPlaceLantern({ x, z }) {
    return z >= -14 && Math.abs(x) < 8.35 && canWalk(x, z) &&
      Math.hypot(x - mothSpot.x, z - mothSpot.z) >= 0.65 &&
      plantingSpots.every(spot => Math.hypot(x - spot.x, z - spot.z) >= 1.03);
  }

  function canSetMat({ x, z }) {
    return [0, 1, 2, 3, 4, 5, 6, 7].every(i => {
      const angle = i * Math.PI / 4;
      return canPlaceLantern({ x: x + 0.8 * Math.cos(angle), z: z + 0.58 * Math.sin(angle) });
    }) && canPlaceLantern({ x, z }) && Math.hypot(x - pipSpot.x, z - pipSpot.z) > 1.25 &&
      Math.hypot(x - quest.lantern.x, z - quest.lantern.z) > 1.2;
  }

  function updateQuest(changes) {
    Object.assign(quest, changes);
    saveNotice.hidden = saveQuest(quest);
    showQuestObjects();
    updateGuide();
  }

  function showQuestObjects() {
    seed.visible = quest.stage === "seed";
    const step = currentStep();
    pip.visible = Boolean(quest.lantern);
    blanket.visible = Boolean(picnic.mat);
    if (picnic.mat) blanket.position.set(picnic.mat.x, 0, picnic.mat.z);
    const first = plantingSpots.findIndex(spot => spot.id === quest.plot);
    plotRings.forEach((ring, i) => {
      ring.visible = step === "plant" || (step === "sow" && i !== first);
    });
    flowers.forEach((plant, i) => {
      const spot = plantingSpots[i === 0 ? first : 1 - first];
      if (spot) plant.plant.position.set(spot.x, 0, spot.z);
      plant.plant.visible = i === 0 ? first >= 0 : ["drink", "thanks", "decorate"].includes(step);
      const open = plant.plant.visible && step !== (i === 0 ? "water" : "drink");
      plant.bud.visible = !open;
      plant.bloom.visible = open;
      plant.glow.visible = open;
      plant.light.intensity = open ? 10 : 0;
      const color = petalColors[picnic.colors[i]];
      plant.petals.color.setHex(color);
      plant.petals.emissive.setHex(color);
      plant.light.color.setHex(color);
    });
    flower = ["drink", "thanks", "decorate"].includes(step) ? flowers[1] : flowers[0];
    flowerPosition = flower.plant.position;
    bugs.forEach((bug, i) => {
      bug.visible = step === "hunt" || picnic.found[i];
    });
    lantern.visible = quest.lantern !== null;
    if (quest.lantern) lantern.position.set(quest.lantern.x, 0, quest.lantern.z);
  }

  function talkToMoth() {
    const meet = quest.stage === "meet";
    conversation.show({
      id: "moth", name: "Moth", hearts: friends.level("moth"),
      questTitle: meet ? questTitles.moth : null,
      text: meet ? "I keep bumping into my own doorstep. Could you find a seed and grow me a light?" :
        "I can see my doorstep! Take this lantern. Where should it glow?",
      button: meet ? "I’ll find a seed" : "Place my lantern",
      accept() {
        visitDialog.close();
        updateQuest({ stage: meet ? "seed" : "lantern" });
        if (!meet) beginPlacement("lantern");
      },
    });
  }

  function waterFlower() {
    stopWalking();
    face(wateringBed ?? flowerPosition);
    wateringSince = time;
    play("water");
  }

  function friendly(target) {
    return quest.lantern && picnic.mat && (target.kind === "pip" || target.kind === "moth");
  }

  function available(target) {
    if (friendly(target)) return true;
    return target.stages.includes(currentStep()) && !(target.kind === "bug" && picnic.found[target.index]);
  }

  const decor = document.querySelector("#cottage-decor");
  const decorInfo = document.querySelector("#decor-info");
  const decorItems = document.querySelector("#decor-items");
  const craftedRecipes = () => recipes.filter(({ id }) => patch.made(id));
  function showDecor() {
    decorInfo.textContent = room.canPlaceCraft() ? "Choose a piece to place or store."
      : "Store a piece to make room for another.";
    decorItems.replaceChildren();
    for (const recipe of craftedRecipes()) {
      const row = document.createElement("div");
      const label = document.createElement("span");
      const button = document.createElement("button");
      const placed = room.craftedIndex(recipe.id) >= 0;
      label.textContent = recipe.name;
      button.textContent = placed ? "Store" : "Place";
      button.disabled = !placed && !room.canPlaceCraft();
      button.setAttribute("aria-label", button.textContent + " " + recipe.name);
      button.onclick = () => {
        if (placed) {
          if (room.storeCraft(recipe.id)) {
            play("wood");
            showDecor();
            decorItems.querySelector("button:enabled")?.focus();
          } else decorInfo.textContent = "Couldn’t save. Your furniture is still in place.";
          return;
        }
        decor.close();
        selectFurniture(room.items.length);
        pendingCraft = recipe.id;
        roomHint("Choose a golden spot for " + recipe.name.toLowerCase() + ".");
      };
      row.append(label, button);
      decorItems.append(row);
    }
  }
  function openDecor() {
    if (!craftedRecipes().length) return;
    stopWalking();
    showDecor();
    decor.showModal();
  }
  document.querySelector("#decor-close").onclick = () => decor.close();

  function roomHint(text) {
    clearTimeout(hintTimer);
    hint.hidden = false;
    const ready = selected === null && craftedRecipes().length > 0;
    message.textContent = text;
    action.hidden = selected === null && !ready;
    action.textContent = ready ? "Crafted furniture" : "Cancel";
    if (selected === null) hintTimer = setTimeout(() => { hint.hidden = true; }, 4200);
  }

  function switchRoom(next) {
    stopWalking();
    menu.close();
    inside = next;
    refreshLights();
    play("wood");
    selected = null;
    pendingCraft = null;
    shortcuts.hidden = false;
    canvas.parentElement.classList.toggle("inside", inside);
    menu.classList.toggle("inside", inside);
    closeMenu.textContent = inside ? "Back to room" : "Back to garden";
    change.hidden = leave.hidden = theme.hidden = !inside;
    const world = inside ? room.scene : scene;
    world.add(player.root, marker);
    if (inside) {
      canvas.setAttribute("aria-label", "My cottage");
      player.root.position.set(0, 0, 1.94);
      area.textContent = "My cottage";
      roomHint("Tap the pink wardrobe to dress up. Tap furniture to move it or the rug to change colors.");
    } else {
      canvas.setAttribute("aria-label", "A 3D garden at twilight");
      player.root.position.set(doorway.x, elevation(doorway.x), 1.25);
      lastHint = null;
      updateGuide();
    }
    player.model.rotation.y = 0;
    showPlace(inside ? "My cottage" : "Hearth Hill");
    resize();
    updateCamera(0);
  }

  function visitCottage() {
    menu.close();
    walkTo(new THREE.Vector3(doorway.x, 0, doorway.z + 0.72), () => switchRoom(true));
    traveling = destinations[3];
  }
  leave.onclick = () => switchRoom(false);

  function changeColors() {
    menu.close();
    room.state.theme = (room.state.theme + 1) % room.palettes.length;
    room.refresh(null);
    saveNotice.hidden = room.save();
  }
  theme.onclick = changeColors;
  change.onclick = openWardrobe;
  function openWardrobe() {
    stopWalking();
    menu.close();
    wardrobe.open();
  }

  function selectFurniture(index) {
    stopWalking();
    selected = index;
    pendingCraft = null;
    shortcuts.hidden = selected !== null;
    room.refresh(selected);
    roomHint(selected === null ? "Tap the green mat to go outside." : "Tap a golden spot.");
  }

  function tapRoom() {
    if (selected !== null) {
      const padIndex = room.pads.findIndex(pad => pad.visible && pad.position.distanceTo(tapped) < 0.72);
      if (padIndex >= 0) {
        saveNotice.hidden = room.placeFurniture(selected, padIndex, pendingCraft);
        play("wood");
        selectFurniture(null);
      }
      return;
    }
    if (Math.abs(tapped.x) < 1 && tapped.z > 2.55 && tapped.z < 3.65) {
      switchRoom(false);
      return;
    }
    const hit = raycaster.intersectObjects([room.wardrobe, ...room.items], true)[0];
    if (hit && room.wardrobe.getObjectById(hit.object.id)) return openWardrobe();
    if (hit) {
      const index = room.items.findIndex(item => item.getObjectById(hit.object.id));
      if (index >= 0) selectFurniture(index);
    } else if (Math.hypot(tapped.x, tapped.z - 0.25) < 1.06) {
      changeColors();
    } else if (roomWalkable(tapped.x, tapped.z)) {
      walkTo(tapped);
    }
  }

  function updateGuide() {
    if (inside) return;
    const step = currentStep();
    const nextRegion = areaAt(player.root.position.x, player.root.position.z, patch.hollow.stage === "open");
    if (nextRegion !== region) {
      region = nextRegion;
      showPlace(region.name);
    }
    const exploring = region !== destinations[0] || traveling;
    const busy = visitDialog.open || placing || wateringSince !== null;
    const showBedHint = region === bloom && !traveling && !busy && !patch.owns("beds");
    const butterflyNearby = region === grove && nearButterfly();
    const canCatch = butterflyNearby && butterfly.resting;
    const lanternNearby = region === grove && player.root.position.distanceTo(hollow.entrance.position) < 2.4;
    const state = [step, butterflyNearby, canCatch, lanternNearby, patch.caughtButterfly, patch.trail, patch.hollow.stage, region.name, traveling?.name, visitDialog.open, placing, invalidSpot,
      wateringSince, showBedHint, picnic.found.join(), Boolean(picnic.mat), pack.found.size].join("|");
    if (state === lastHint) return;
    lastHint = state;
    shortcuts.hidden = Boolean(busy);
    area.textContent = region.name;
    const instructions = {
      invite: "Pip has something to tell you!",
      hunt: picnic.found.some(Boolean) ? "One more firefly to find!" : "Find two golden fireflies.",
      sow: "They brought a star seed! Plant it.",
      drink: "Tap the starflower to water it.",
      thanks: "The guests are here! Go see Pip.",
      decorate: picnic.mat ? "Show your finds to Pip and Moth, or tap a flower to change its color." : "Choose a picnic spot.",
      meet: "Moth has something to tell you. Tap Moth by the pond.",
      seed: "Find the seed by the pond.",
      plant: "Choose where to plant your seed.",
      water: "Tap the glowflower to water it.",
      reward: "It bloomed! Go tell Moth.",
      lantern: quest.lantern ? "Your garden is glowing." : "Find a home for your lantern.",
    };
    let text = instructions[step];
    let buttonText = "";
    if (exploring && !busy) {
      text = traveling ? "Walking to " + traveling.name + "…" : region.name;
      if (!traveling && region === destinations[1]) {
        text = pack.count(0) === 3 ? "You found all three acorns!" : "Find the glowing acorns · " + pack.count(0) + " / 3";
      }
      if (!traveling && region === destinations[2]) {
        text = pack.count(1) === 3 ? "Try the stepping stones downstream." : "Look for crystals on both banks · " + pack.count(1) + " / 3";
      }
      if (!traveling && region === grove) {
        if (canCatch) {
          text = "The butterfly is resting.";
          buttonText = "Catch butterfly";
        } else if (butterflyNearby) text = "Wait for the butterfly to land.";
        else if (patch.trail !== "found") text = trailObjective(patch.trail);
        else if (patch.hollow.stage === "seed") text = lanternNearby ? "Tap the soil to plant your moonflower." : "Follow the stones east to the moonflower bed.";
        else if (patch.hollow.stage === "dry") text = hollowObjective("dry");
        else if (lanternNearby && patch.hollow.stage === "open") text = "Follow the lantern path into Moonflower Hollow.";
        else text = patch.caughtButterfly ? "Waterfall Grove" : "Look for a golden butterfly just above the stone path.";
      }
      if (!traveling && region === hollowRegion) text = "Pick moonflowers for a cottage lantern.";
      if (!traveling && region === destinations[2] && patch.trail === "ready") text = trailObjective("ready");
      if (!traveling && region === destinations[3]) {
        text = "Follow the path south to Bloom Isle.";
      }
      if (!traveling && region === market) {
        text = "Visit Maple’s stall to sell your harvest.";
      }
      if (!traveling && region === bloom) {
        text = patch.planter ? "Use the workbench to craft, or tend your beds."
          : patch.started() ? "Tap a bed to check your plants." : "Tap a bed to plant your first seed.";
      }
    } else if (placing) {
      text = placing === "mat" ? "Tap the grass for your picnic." : "Tap the grass to set down your lantern.";
      if (invalidSpot) text = "Pick an open spot on the grass.";
      buttonText = "Cancel";
    } else if (wateringSince !== null) {
      text = "A little sip…";
    } else if (step === "decorate" && !picnic.mat) {
      buttonText = "Place picnic";
    } else if (step === "lantern") {
      buttonText = "Place lantern";
    }
    clearTimeout(hintTimer);
    wateringIcon.toggleAttribute("hidden", wateringSince === null);
    bedHint.hidden = !showBedHint;
    hint.hidden = visitDialog.open || !lesson.hidden || Boolean(traveling);
    if (!buttonText && !busy) hintTimer = setTimeout(() => { hint.hidden = true; }, 3400);
    if (message.textContent !== text) message.textContent = text;
    if (action.textContent !== buttonText) action.textContent = buttonText;
    action.hidden = !buttonText;
  }

  function markDestination(destination) {
    marker.position.set(destination.x, elevation(destination.x, destination.z) + 0.14, destination.z);
    markerStart = time;
    marker.visible = !reducedMotion.matches;
  }

  function walkTo(destination, onArrival = null) {
    const start = player.root.position.clone();
    start.y = 0;
    const path = inside ? [destination.clone()] : findRoute(start, destination);
    if (!path.length) return;
    traveling = null;
    waypoints = path;
    arrival = onArrival;
    markDestination(destination);
  }

  function stopWalking() {
    traveling = null;
    waypoints = [];
    arrival = null;
    marker.visible = false;
  }

  function face(target) {
    direction.subVectors(target, player.root.position);
    player.model.rotation.y = Math.atan2(direction.x, direction.z);
  }

  function approachTarget(target) {
    if (!available(target)) return;
    const interact = () => {
      if (!available(target)) return;
      face(target.position);
      if (friendly(target)) chat(target.kind);
      else target.interact?.();
    };
    if (target.interact && !friendly(target) && player.root.position.distanceToSquared(target.position) <= 1.1 ** 2) {
      stopWalking();
      interact();
      return;
    }

    approach.copy(target.position);
    if (friendly(target)) {
      // Stand beside the neighbor so both faces stay in view.
      approach.x -= 1.02;
      approach.z += 0.77;
    } else {
      approach.x += target.kind === "moth" ? -0.03 : 0.22;
      approach.z += target.kind === "moth" ? 0.68 : 0.83;
    }
    walkTo(approach, interact);
  }

  const readMovement = bindControls(canvas, {
    tap: handleTap,
    blocked: () => Boolean(selected !== null || visitDialog.open || placing || shop.dialog.open || patch.dialog.open || workbench.dialog.open || decor.open || wardrobe.dialog.open || menu.open || wateringSince !== null),
    interrupt() {
      finishLesson();
      stopWalking();
    },
    menu: openMenu,
  });

  function approachBed(index) {
    const bed = beds[index];
    const lane = bed.unlock ? bloom.z : bed.z < bloom.z ? bed.z + 1.2 : bed.z - 1.2;
    const x = bed.unlock ? bed.x + Math.sign(bloom.x - bed.x) * 1.2 : bed.x;
    walkTo(new THREE.Vector3(x, 0, lane), () => {
      face(new THREE.Vector3(bed.x, 0, bed.z));
      patch.open(index);
    });
  }

  function placeAt(point) {
    const mat = picnic.mat;
    invalidSpot = placing === "mat" ? !canSetMat(point) :
      !canPlaceLantern(point) || Math.hypot(point.x - pipSpot.x, point.z - pipSpot.z) < 0.7 ||
      (mat && Math.hypot(point.x - mat.x, point.z - mat.z) < 1.2);
    if (!invalidSpot) {
      const spot = { x: point.x, z: point.z };
      if (placing === "mat") picnic.mat = spot;
      else quest.lantern = spot;
      play("wood");
      placing = false;
      markDestination(point);
      updateQuest({});
    } else {
      updateGuide();
    }
  }

  function changePetals(i) {
    picnic.colors[i] = (picnic.colors[i] + 1) % petalColors.length;
    updateQuest({});
  }

  function handleTap(event) {
    if (visitDialog.open || wateringSince !== null || menu.open) return;
    finishLesson();
    const rect = canvas.getBoundingClientRect();
    cursor.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2);
    raycaster.setFromCamera(cursor, camera);
    ground.constant = 0;
    if (!raycaster.ray.intersectPlane(ground, tapped)) return;
    for (let i = 0; !inside && i < 4; i++) {
      ground.constant = -elevation(tapped.x, tapped.z);
      raycaster.ray.intersectPlane(ground, tapped);
    }
    tapped.y = 0;
    function distanceToObject(position, height) {
      projected.copy(position);
      projected.y += height;
      projected.project(camera);
      return Math.hypot((projected.x - cursor.x) * rect.width / 2,
        (projected.y - cursor.y) * rect.height / 2);
    }
    if (inside && (selected !== null || (Math.abs(tapped.x) < 1 && tapped.z > 2.55))) return tapRoom();
    if (inside) return tapRoom();
    if (!placing && raycaster.intersectObject(house, true).length) {
      visitCottage();
      return;
    }
    if (!placing) {
      for (const person of residents) {
        if (raycaster.intersectObject(person.root, true).length || distanceToObject(person.root.position, 0.75) < 29) return visitNeighbor(person);
      }
      if (raycaster.intersectObject(falls.lamp, true).length || distanceToObject(falls.lamp.position, 1.4) < 24) return useLamp();
      for (const target of hollowTargets) {
        if (hollowTargetAvailable(target) && (raycaster.intersectObject(target.model, true).length ||
            distanceToObject(target.model.position, 0.45) < 23)) return approachMoonflowers(target);
      }
      if (butterfly.visible && distanceToObject(butterfly.root.position, 0) < 28) return tryButterfly();
      if (falls.drop.visible && distanceToObject(falls.drop.position, 0.65) < 28) return seekDrop();
      if (raycaster.intersectObject(shop.root, true).length) return visitMarket();
      if (raycaster.intersectObject(workbench.root, true).length) return useWorkbench();
      const index = patch.hit(raycaster);
      if (index >= 0) {
        approachBed(index);
        return;
      }
      for (const fruit of pack.objects) {
        if (fruit.visible && Math.hypot(tapped.x - fruit.position.x, tapped.z - fruit.position.z) < 1.2) {
          walkTo(new THREE.Vector3(fruit.position.x, 0, fruit.position.z));
          return;
        }
      }
    }

    if (placing) {
      placeAt(tapped);
      return;
    }

    if (picnic.mat) {
      for (const [i, plant] of flowers.entries()) {
        projectedTarget.copy(plant.plant.position);
        projectedTarget.y = 1;
        projectedTarget.project(camera);
        if (Math.hypot((projectedTarget.x - cursor.x) * rect.width / 2,
          (projectedTarget.y - cursor.y) * rect.height / 2) < 32) {
          changePetals(i);
          return;
        }
      }
    }
    let hit = null;
    let hitDistance = 32;
    for (const target of targets) {
      if (!available(target)) continue;
      projectedTarget.copy(target.position);
      projectedTarget.y = target.height * 0.50;
      projectedTarget.project(camera);
      const distance = Math.hypot((projectedTarget.x - cursor.x) * rect.width / 2,
        (projectedTarget.y - cursor.y) * rect.height / 2);
      if (distance >= hitDistance) continue;
      hit = target;
      hitDistance = distance;
    }
    if (hit) approachTarget(hit);
    else if (lantern.visible && distanceToObject(lantern.position, 0.4) < 25) beginPlacement("lantern");
    else if (blanket.visible && distanceToObject(blanket.position, 0.2) < 34) beginPlacement("mat");
    else walkTo(tapped);
  }

  function beginPlacement(item) {
    menu.close();
    stopWalking();
    invalidSpot = false;
    placing = item;
    updateGuide();
  }

  action.addEventListener("click", () => {
    if (inside) {
      if (selected !== null) selectFurniture(null);
      else openDecor();
      return;
    }
    if (!placing && nearButterfly() && butterfly.resting) return tryButterfly();
    if (placing) {
      placing = false;
    } else if (currentStep() === "decorate") {
      beginPlacement("mat");
    } else if (currentStep() === "lantern") {
      beginPlacement("lantern");
    }
    updateGuide();
  });

  let speed = 0;
  let stride = 0;
  const yaw = Math.atan2(cameraOffset.x, cameraOffset.z);
  const padPrompt = document.querySelector("#pad-prompt");
  const cursorRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.49, 32).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xffdc7c, depthTest: false, transparent: true }));
  cursorRing.renderOrder = 20;
  cursorRing.visible = false;
  scene.add(cursorRing);
  const placementPoint = new THREE.Vector3();
  let aiming = false, furnitureSpot, candidateIndex = 0, padInput;
  const controller = bindGamepad({ announce: showPlace, handle: controllerAction, menu, backFromMenu });

  function nearby() {
    const choices = [];
    const playerPos = player.root.position;
    function add(pos, label, run, radius = 1.85) {
      const distance = Math.hypot(playerPos.x - pos.x, playerPos.z - pos.z);
      if (distance <= radius) choices.push({ pos, label, run, distance });
    }
    if (inside) {
      if (craftedRecipes().length) add(playerPos, "Crafted furniture", openDecor);
      add(room.wardrobe.position, "Wardrobe", openWardrobe);
      add({ x: 0, z: 3.03 }, "Go outside", () => switchRoom(false), 1.3);
      add({ x: 0, z: 0.25 }, "Change colors", changeColors, 1.15);
      room.items.forEach((item, i) => add(item.position, "Move furniture", () => selectFurniture(i)));
    } else {
      for (const target of targets) {
        if (available(target)) add(target.position, target.kind === "flower" ? "Water flower" : target.name,
          () => approachTarget(target), 2.25);
      }
      for (const n of residents) add(n, "Talk to " + n.name, () => visitNeighbor(n), 2.25);
      add(falls.lamp.position, patch.trail === "ready" ? "Light lantern" : "Trail lantern", useLamp, 2.3);
      if (butterfly.visible && butterfly.resting) add(butterfly.root.position, "Catch butterfly", tryButterfly, catchRadius);
      if (falls.drop.visible) add(falls.drop.position, "Collect Mistdrop", seekDrop, 2);
      for (const target of hollowTargets) {
        if (hollowTargetAvailable(target)) add(target.model.position, target.label, () => approachMoonflowers(target), 1.8);
      }
      add(counter, "Visit Maple", visitMarket, 2.65);
      add(benchPosition, "Use workbench", useWorkbench, 2.2);
      add(doorway, "Enter cottage", visitCottage, 2.4);
      beds.forEach((bed, i) => add(bed, bed.unlock && !patch.owns(bed.unlock) ? "Inspect locked bed" : "Tend bed", () => approachBed(i), 2.1));
      if (picnic.mat) {
        flowers.forEach((plant, i) => add(plant.plant.position, "Change petals", () => changePetals(i)));
        add(picnic.mat, "Move picnic", () => beginPlacement("mat"));
      }
      if (quest.lantern) add(quest.lantern, "Move lantern", () => beginPlacement("lantern"));
    }
    return choices.sort((a, b) => a.distance - b.distance);
  }

  function controllerAction(command) {
    finishLesson();
    if (wateringSince !== null) return;
    if (["pack", "quests", "friends", "map", "settings"].includes(command)) return openMenu(command);
    if (command === "back") {
      stopWalking();
      if (selected !== null || placing) action.click();
      return;
    }
    if (selected !== null) {
      const spots = room.pads.filter(p => p.visible).map(p => ({ x: p.position.x, y: p.position.z, pad: p }));
      const current = spots.find(s => s.pad === furnitureSpot) ?? spots[0];
      if (command === "accept") {
        tapped.copy(current.pad.position);
        tapRoom();
      } else {
        furnitureSpot = (neighbor(spots, current, command) ?? current).pad;
      }
      return;
    }
    if (placing) {
      if (aiming && command === "accept") placeAt(placementPoint);
      return;
    }
    const choices = nearby();
    if (command === "accept") {
      stopWalking();
      if (choices.length) choices[candidateIndex % choices.length].run();
      else if (!action.hidden) action.click();
      candidateIndex = 0;
    } else if (choices.length) {
      const offset = command === "left" || command === "up" ? -1 : 1;
      candidateIndex = (candidateIndex + choices.length + offset) % choices.length;
    }
  }

  function updateController(now, delta) {
    const stick = controller.poll(now);
    padInput = null;
    cursorRing.visible = false;
    if (!placing || !controller.active) aiming = false;
    if (!controller.active || menu.open || visitDialog.open || shop.dialog.open || patch.dialog.open || workbench.dialog.open || decor.open || wardrobe.dialog.open || wateringSince !== null) {
      if (!padPrompt.hidden) padPrompt.hidden = true;
      return;
    }
    finishLesson();
    if (cursorRing.parent !== player.root.parent) player.root.parent.add(cursorRing);
    let label, point;
    if (placing) {
      if (!aiming) {
        placementPoint.copy(player.root.position);
        placementPoint.z += 1.3;
        aiming = true;
      }
      if (stick) {
        const angle = yaw + Math.atan2(stick.x, stick.y);
        placementPoint.x += Math.sin(angle) * delta * stick.speed;
        placementPoint.z += Math.cos(angle) * delta * stick.speed;
        placementPoint.sub(player.root.position).clampLength(0, 3.25).add(player.root.position);
      }
      point = placementPoint;
      label = "Place here · Stick to aim · B Cancel";
    } else if (selected !== null) {
      if (!furnitureSpot?.visible) furnitureSpot = room.pads.find(p => p.visible);
      point = furnitureSpot.position;
      label = "Place · D-pad to choose · B Cancel";
    } else {
      if (stick) {
        stopWalking();
        candidateIndex = 0;
        padInput = stick;
      }
      const choices = nearby();
      if (choices.length) {
        const choice = choices[candidateIndex % choices.length];
        label = choice.label + (choices.length > 1 ? " · D-pad to switch" : "");
        point = choice.pos;
      } else if (!action.hidden) label = action.textContent;
    }
    if (point) {
      cursorRing.position.set(point.x, (inside ? 0 : elevation(point.x, point.z)) + 0.13, point.z);
      cursorRing.visible = true;
    }
    if (label) {
      const text = "Ⓐ " + label;
      if (padPrompt.textContent !== text) padPrompt.textContent = text;
    }
    if (padPrompt.hidden === Boolean(label)) padPrompt.hidden = !label;
  }

  function updatePlayer(delta) {
    player.root.position.y = 0;
    const next = waypoints[0];
    const input = readMovement() ?? padInput;
    let moving = Boolean(next);
    if (input) {
      speed = THREE.MathUtils.damp(speed, input.speed, 16, delta);
      const angle = (inside ? 0 : yaw) + Math.atan2(input.x, input.y);
      const position = player.root.position;
      const { x, z } = position;
      slide(position, Math.sin(angle) * speed * delta, Math.cos(angle) * speed * delta, inside ? roomWalkable : canWalk);
      moving = position.x !== x || position.z !== z;
      const turn = angle - player.model.rotation.y;
      player.model.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, delta * 16);
    } else {
      speed = next ? 3.75 : 0;
    }
    if (next && !input) {
      direction.subVectors(next, player.root.position);
      const distance = direction.length();
      const step = Math.min(3.75 * delta, distance);
      if (distance > 0.001) {
        player.root.position.addScaledVector(direction, step / distance);
        const targetAngle = Math.atan2(direction.x, direction.z);
        const angle = targetAngle - player.model.rotation.y;
        player.model.rotation.y += Math.atan2(Math.sin(angle), Math.cos(angle)) * Math.min(1, delta * 15);
      }
      if (step >= distance) {
        player.root.position.copy(next);
        waypoints.shift();
        if (!waypoints.length && arrival) {
          const onArrival = arrival;
          arrival = null;
          onArrival();
        }
      }
    }
    if (!inside) updateOutdoorPosition();
    animatePlayer(moving, delta);
  }

  function updateOutdoorPosition() {
    const { x, z } = player.root.position;
    player.root.position.y = elevation(x, z);
    if (Math.abs(x - 10) < 2 && (Math.abs(z) < 1 || Math.abs(z - 5) < 0.5)) player.root.position.y = 0.1;
    if (patch.trail === "lit" && player.root.position.distanceToSquared(falls.drop.position) < 0.65 &&
        patch.progressTrail("found")) {
      play("pickup");
      showPlace("Mistdrop found!");
    }
    if (Math.abs(x - 10) < 2 && Math.abs(z + 16.8) < 0.8) player.root.position.y = 0.15;
    const discovery = pack.collect(player.root.position);
    if (discovery) {
      if (!room.unlock(pack.count)) saveNotice.hidden = false;
      showPlace(discovery);
      play("pickup");
    }
    if (!visitDialog.open && !menu.open && !placing && wateringSince === null) {
      for (const target of targets) {
        if ((target.kind === "seed" || target.kind === "bug") && available(target) &&
          player.root.position.distanceToSquared(target.position) < 0.85) {
          target.interact();
          break;
        }
      }
    }
  }

  function animatePlayer(moving, delta) {
    if (moving) stride += delta * (6 + speed * 2.6);
    const gait = moving && !reducedMotion.matches ? Math.sin(stride) : 0;
    player.model.rotation.x = !reducedMotion.matches && moving && speed > 4 ? 0.12 : 0;
    player.pose(gait, reducedMotion.matches ? 0 : time, wateringSince !== null);
    if (marker.visible) {
      const age = time - markerStart;
      marker.scale.setScalar(1 + age * 0.46);
      ringMaterial.opacity = Math.max(0, 0.9 - age * 1.18);
      marker.visible = ringMaterial.opacity > 0;
    }
  }

  function updateFlower() {
    if (wateringSince !== null) {
      const age = time - wateringSince;
      const bloomTime = reducedMotion.matches ? 0.38 : 0.86;
      player.can.visible = true;
      player.can.rotation.x = THREE.MathUtils.smoothstep(age, 0, 0.22) * 0.55;
      for (const [i, drop] of drops.entries()) {
        const t = (age - i * 0.035) / 0.40;
        drop.visible = !reducedMotion.matches && t >= 0 && t < 1;
        if (!drop.visible) continue;
        drop.position.lerpVectors(player.root.position, wateringBed ?? flowerPosition, 0.26 + t * 0.74);
        drop.position.x += Math.sin(i * 6.7) * t * 0.17;
        drop.position.z += Math.cos(i * 6.7) * t * 0.17;
        drop.position.y = player.root.position.y + THREE.MathUtils.lerp(0.84, wateringBed ? 0.33 : 0.17, t) + Math.sin(t * Math.PI) * 0.46;
      }
      if (age >= bloomTime) {
        wateringSince = null;
        player.can.visible = false;
        for (const drop of drops) drop.visible = false;
        if (wateringBed) {
          wateringBed = null;
          showPlace("Growing!");
          return;
        }
        bloomSince = time;
        if (currentStep() === "drink") advance("thanks");
        else updateQuest({ stage: "reward" });
      }
    }
    if (flower.bloom.visible) {
      const growth = reducedMotion.matches || bloomSince === null ? 1 : THREE.MathUtils.smoothstep(time - bloomSince, 0, 0.59);
      flower.bloom.scale.setScalar(Math.max(0.015, growth));
      flower.glow.material.opacity = growth * 0.66;
      flower.light.intensity = growth * 10;
    }
    flower.stalk.rotation.z = reducedMotion.matches ? 0 : Math.sin(time * 1.5) * 0.038;
  }

  function updateCamera(delta) {
    if (inside) {
      camera.position.set(0, 12.8, 13.5);
      camera.lookAt(0, 0.9, 0);
      camera.updateMatrixWorld();
      return;
    }
    cameraTarget.copy(player.root.position);
    cameraTarget.y += 0.7;
    const upstream = THREE.MathUtils.smoothstep(-player.root.position.z, 12, 17);
    cameraTarget.z -= 0.65 + upstream * 1.35;
    if (delta === 0) softFollow.copy(cameraTarget);
    else softFollow.lerp(cameraTarget, 1 - Math.exp(-delta * 5.5));
    camera.position.copy(softFollow).add(cameraOffset);
    camera.lookAt(softFollow);
    camera.updateMatrixWorld();

  }

  const glints = Array.from({ length: 3 }, () => {
    const glint = new THREE.Mesh(new THREE.OctahedronGeometry(0.075), new THREE.MeshBasicMaterial({ color: 0xffef9b }));
    scene.add(glint);
    return glint;
  });
  const questBadge = document.createElement("canvas");
  questBadge.width = questBadge.height = 64;
  const badgePaint = questBadge.getContext("2d");
  badgePaint.beginPath();
  badgePaint.arc(32, 32, 28, 0, Math.PI * 2);
  badgePaint.fillStyle = "#ffce8c";
  badgePaint.fill();
  badgePaint.lineWidth = 4;
  badgePaint.strokeStyle = "#332522";
  badgePaint.stroke();
  badgePaint.fillStyle = "#332522";
  badgePaint.fillRect(28, 15, 8, 22);
  badgePaint.beginPath();
  badgePaint.arc(32, 45, 4, 0, Math.PI * 2);
  badgePaint.fill();
  const questBadgeTexture = new THREE.CanvasTexture(questBadge);
  questBadgeTexture.colorSpace = THREE.SRGBColorSpace;
  const questBadgeMaterial = new THREE.SpriteMaterial({ map: questBadgeTexture, depthWrite: false, toneMapped: false });
  const questMarkers = [
    { id: "moth", actor: moth, height: 1.15 },
    { id: "pip", actor: pip, height: 1.48 },
    ...residents.map(person => ({ id: person.id, actor: person.root, height: 2.02 })),
  ].map(marker => {
    const sprite = new THREE.Sprite(questBadgeMaterial);
    sprite.scale.setScalar(0.65);
    scene.add(sprite);
    return { ...marker, sprite };
  });
  function animateInteraction(t) {
    for (const { id, actor, height, sprite } of questMarkers) {
      sprite.visible = actor.visible && hasQuestOffer(id) && !visitDialog.open && wateringSince === null;
      if (sprite.visible) {
        sprite.position.copy(actor.position);
        sprite.position.y += height;
      }
    }
    const focus = picnic.mat
      ? targets.find(target => friendly(target) && target.position.distanceToSquared(player.root.position) < 6.25)
      : targets.find(target => available(target) && ["flower", "pip", "moth", "seed"].includes(target.kind));
    for (const [i, glint] of glints.entries()) {
      glint.visible = Boolean(focus && !visitDialog.open && wateringSince === null);
      if (!glint.visible) continue;
      const angle = t * 1.7 + i * 2.1;
      glint.position.copy(focus.position);
      glint.position.x += 0.43 * Math.cos(angle);
      glint.position.y = focus.height + 0.08 + 0.14 * Math.sin(angle * 2);
      glint.scale.set(0.7, 1.3 + 0.5 * Math.cos(angle), 0.7);
    }
    for (const friend of [moth, pip]) {
      const dx = player.root.position.x - friend.position.x;
      const dz = player.root.position.z - friend.position.z;
      const close = Math.hypot(dx, dz) < 2.4;
      friend.rotation.y = close ? Math.atan2(dx, dz) : 0;
      if (close) friend.rotation.z += 0.13 * Math.sin(t * 6);
    }
  }

  resize();
  window.addEventListener("resize", resize);
  hollow.update(patch.hollow, trailOpen(patch.trail), false, 0);
  showQuestObjects();
  updateGuide();
  updateCamera(0);
  let previous = performance.now();
  renderer.setAnimationLoop(now => {
    const delta = Math.min((now - previous) / 1000, 0.05);
    previous = now;
    if (patch.tickHollow()) {
      setHollowOpen(true);
      play("pickup");
      showPlace("Moonflower Hollow is open!");
    }
    updateController(now, delta);
    if (wardrobe.dialog.open) return wardrobe.animate(now / 1000);
    time += delta;
    updatePlayer(delta);
    if (inside) {
      renderer.render(room.scene, camera);
      return;
    }
    updateFlower();
    const butterflyActive = player.root.position.z < -15 && !document.querySelector("dialog[open]");
    butterfly.update(delta, trailOpen(patch.trail), butterflyActive, reducedMotion.matches);
    updateGuide();
    updateCamera(delta);
    const ambientTime = reducedMotion.matches ? 0 : time;
    animateRain(raining, ambientTime, softFollow);
    falls.animate(ambientTime);
    hollow.update(patch.hollow, trailOpen(patch.trail), canvas.parentElement.classList.contains("night"), ambientTime);
    patch.animate(ambientTime);
    shop.animate(ambientTime);
    landscape.animate(ambientTime, player.root.position, delta);
    for (const [i, bug] of bugs.entries()) {
      if (!bug.visible) continue;
      const angle = ambientTime * 1.3 + i * Math.PI;
      bug.position.y = 0.82 + Math.sin(angle * 2) * 0.15;
      if (picnic.found[i]) {
        const home = picnic.mat ?? pipSpot;
        bug.position.x = home.x + Math.cos(angle) * 0.95;
        bug.position.z = home.z + Math.sin(angle) * 0.58;
      }
    }
    for (const n of residents) n.animate(ambientTime, player.root.position, patch.hearts(n.id));
    pip.rotation.z = Math.sin(ambientTime * 1.6) * 0.045;
    moth.position.y = 0.81 + Math.sin(ambientTime * 2.4) * 0.075;
    moth.rotation.z = Math.sin(ambientTime * 1.8) * 0.04;
    animateInteraction(ambientTime);
    for (const [i, ripple] of ripples.entries()) {
      const age = (ambientTime * 0.35 + i * 0.36) % 1;
      const radius = 0.18 + age * 0.51;
      ripple.scale.set(radius, 1, radius * 0.75);
      ripple.material.opacity = Math.sin(age * Math.PI) * 0.36;
    }
    for (const [i, { mote, angle, radius, height }] of sparks.entries()) {
      const lit = flower.bloom.visible && i < 12;
      const a = angle + ambientTime * (lit ? 0.64 : 0.25);
      const orbit = lit ? radius * 0.9 : radius * 6.1;
      mote.position.set(
        (lit ? flowerPosition.x : -0.6) + Math.cos(a) * orbit,
        (lit ? 0.48 + height * 0.55 : height) + Math.sin(ambientTime * 1.6 + i) * 0.17,
        (lit ? flowerPosition.z : -0.35) + Math.sin(a) * orbit * 0.88,
      );
      mote.material.opacity = (0.62 + Math.sin(ambientTime * 2.3 + i * 2.8) * 0.36) * (lit ? 1 : 0.68);
    }
    renderer.render(scene, camera);
  });
}

startGame();
