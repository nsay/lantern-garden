import * as THREE from "three";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource-variable/fraunces/wght.css";
import "./style.css";
import { makeFlower, makeGarden, makeGiftLantern, makeMoth, makePlantingSpot, makePlayer, makeSeed, makeSparks } from "./garden.js";
import { loadQuest, mothSpot, plantingSpots, saveQuest, seedSpot } from "./quest.js";
import { canWalk, findRoute } from "./walking.js";

const canvas = document.querySelector("#garden");
const message = document.querySelector("#message");
const speaker = document.querySelector("#speaker");
const action = document.querySelector("#action");
const targetContainer = document.querySelector("#targets");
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
  const flower = makeFlower(scene);
  const flowerPosition = flower.plant.position;
  const moth = makeMoth(scene, mothSpot);
  const seed = makeSeed(scene, seedSpot);
  const plotRings = plantingSpots.map(spot => makePlantingSpot(scene, spot));
  const lantern = makeGiftLantern(scene);
  const player = makePlayer(scene);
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
  const quest = loadQuest();
  if (quest.lantern && !canPlaceLantern(quest.lantern)) quest.lantern = null;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let viewportWidth = 0;
  let viewportHeight = 0;
  let waypoints = [];
  let arrival = null;
  let dialogue = null;
  let placing = false;
  let invalidSpot = false;
  let time = 0;
  let wateringSince = null;
  let bloomSince = null;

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
    const halfHeight = Math.max(5.8, 5.85 / aspect);
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(viewportWidth, viewportHeight, false);
  }

  const mothPosition = new THREE.Vector3(mothSpot.x, 0, mothSpot.z);
  const seedPosition = new THREE.Vector3(seedSpot.x, 0, seedSpot.z);
  const targets = [
    createTarget("moth", "Talk to Moth", "✦", mothPosition, 1.55, ["meet", "reward"], talkToMoth),
    createTarget("seed", "Pick up seed", "✧", seedPosition, 0.82, ["seed"], () => {
      updateQuest({ stage: "plant" });
    }),
    ...plantingSpots.map(spot => createTarget("plot", spot.label, "✧", new THREE.Vector3(spot.x, 0, spot.z), 0.45, ["plant"], () => {
      updateQuest({ stage: "water", plot: spot.id });
    })),
    createTarget("flower", "Glowflower", "✧", flowerPosition, 1.59, ["water"]),
  ];

  function createTarget(kind, name, icon, position, height, stages, interact) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "target-label";
    button.dataset.kind = kind;
    button.hidden = true;
    const glyph = document.createElement("span");
    glyph.setAttribute("aria-hidden", "true");
    glyph.textContent = icon;
    button.append(glyph, name);
    targetContainer.append(button);
    const target = { kind, position, height, stages, interact, button };
    button.addEventListener("click", () => approachTarget(target));
    return target;
  }

  function canPlaceLantern({ x, z }) {
    return canWalk(x, z) &&
      Math.hypot(x - mothSpot.x, z - mothSpot.z) >= 0.65 &&
      plantingSpots.every(spot => Math.hypot(x - spot.x, z - spot.z) >= 1.03);
  }

  function updateQuest(changes) {
    Object.assign(quest, changes);
    saveNotice.hidden = saveQuest(quest);
    showQuestObjects();
    updateGuide();
  }

  function showQuestObjects() {
    seed.visible = quest.stage === "seed";
    for (const ring of plotRings) ring.visible = quest.stage === "plant";
    flower.plant.visible = quest.plot !== null;
    if (quest.plot) {
      const spot = plantingSpots.find(item => item.id === quest.plot);
      flowerPosition.set(spot.x, 0, spot.z);
    }
    const bloomed = quest.stage === "reward" || quest.stage === "lantern";
    flower.bud.visible = !bloomed;
    flower.bloom.visible = bloomed;
    flower.glow.visible = bloomed;
    lantern.visible = quest.lantern !== null;
    if (quest.lantern) lantern.position.set(quest.lantern.x, 0, quest.lantern.z);
  }

  function talkToMoth() {
    if (quest.stage === "meet") {
      dialogue = {
        text: "I keep bumping into my own doorstep. Could you grow me a light?",
        button: "I’ll find a seed",
      };
      updateQuest({ stage: "seed" });
    } else if (quest.stage === "reward") {
      dialogue = {
        text: "I can see my doorstep! Take this lantern. Where should it glow?",
        button: "Place my lantern",
      };
      updateQuest({ stage: "lantern" });
    }
  }

  function nearFlower() {
    return player.root.position.distanceToSquared(flowerPosition) <= 1.52 ** 2;
  }

  function updateGuide() {
    const readyToWater = quest.stage === "water" && nearFlower();
    const busy = dialogue || placing || wateringSince !== null;
    for (const target of targets) {
      const hidden = Boolean(busy) || !target.stages.includes(quest.stage) ||
        (target.kind === "flower" && readyToWater);
      if (target.button.hidden === hidden) continue;
      if (!hidden) positionTarget(target);
      target.button.hidden = hidden;
    }

    const instructions = {
      meet: "Tap to walk, or tap Moth to talk.",
      seed: "Find the seed by the pond.",
      plant: "Choose where to plant your seed.",
      water: readyToWater ? "Give your seed a drink." : "Walk over to your glowflower.",
      reward: "It bloomed! Go tell Moth.",
      lantern: quest.lantern ? "Your garden is glowing." : "Find a home for your lantern.",
    };
    let text = instructions[quest.stage];
    let buttonText = "";
    if (dialogue) {
      text = dialogue.text;
      buttonText = dialogue.button;
    } else if (placing) {
      text = invalidSpot ? "Pick an open spot on the grass." : "Tap the grass to set down your lantern.";
      buttonText = "Cancel";
    } else if (wateringSince !== null) {
      text = "A little sip for the glowflower…";
    } else if (readyToWater) {
      buttonText = "Water flower";
    } else if (quest.stage === "lantern") {
      buttonText = quest.lantern ? "Move lantern" : "Place lantern";
    }
    speaker.hidden = !dialogue;
    if (message.textContent !== text) message.textContent = text;
    if (action.textContent !== buttonText) action.textContent = buttonText;
    action.hidden = !buttonText;
  }

  function markDestination(destination) {
    marker.position.set(destination.x, 0.075, destination.z);
    markerStart = time;
    marker.visible = !reducedMotion.matches;
  }

  function walkTo(destination, onArrival = null) {
    const path = findRoute(player.root.position, destination);
    if (!path.length) return;
    waypoints = path;
    arrival = onArrival;
    markDestination(destination);
  }

  function stopWalking() {
    waypoints = [];
    arrival = null;
    marker.visible = false;
  }

  function face(target) {
    direction.subVectors(target, player.root.position);
    player.model.rotation.y = Math.atan2(direction.x, direction.z);
  }

  function approachTarget(target) {
    if (target.button.hidden) return;
    const interact = () => {
      face(target.position);
      target.interact?.();
    };
    if (target.interact && player.root.position.distanceToSquared(target.position) <= 1.1 ** 2) {
      stopWalking();
      interact();
      return;
    }

    approach.copy(target.position);
    approach.x += target.kind === "moth" ? -0.03 : 0.22;
    approach.z += target.kind === "moth" ? 0.68 : 0.83;
    walkTo(approach, interact);
  }

  canvas.addEventListener("pointerup", event => {
    if (!event.isPrimary || event.button !== 0 || dialogue || wateringSince !== null) return;
    const rect = canvas.getBoundingClientRect();
    cursor.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2);
    raycaster.setFromCamera(cursor, camera);
    if (!raycaster.ray.intersectPlane(ground, tapped)) return;

    if (placing) {
      invalidSpot = !canPlaceLantern(tapped);
      if (!invalidSpot) {
        placing = false;
        markDestination(tapped);
        updateQuest({ lantern: { x: tapped.x, z: tapped.z } });
      } else {
        updateGuide();
      }
      return;
    }

    let hit = null;
    let hitDistance = 32;
    for (const target of targets) {
      if (target.button.hidden) continue;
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
    else walkTo(tapped);
  });

  function beginPlacement() {
    stopWalking();
    invalidSpot = false;
    placing = true;
  }

  action.addEventListener("click", () => {
    if (dialogue) {
      dialogue = null;
      if (quest.stage === "lantern") beginPlacement();
    } else if (placing) {
      placing = false;
    } else if (quest.stage === "water" && nearFlower() && wateringSince === null) {
      stopWalking();
      face(flowerPosition);
      wateringSince = time;
    } else if (quest.stage === "lantern") {
      beginPlacement();
    }
    updateGuide();
  });

  function updatePlayer(delta) {
    const next = waypoints[0];
    const moving = Boolean(next);
    if (next) {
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
    const gait = moving && !reducedMotion.matches ? Math.sin(time * 15) : 0;
    player.model.position.y = Math.abs(gait) * 0.067;
    player.boots[0].position.z = 0.045 + gait * 0.082;
    player.boots[1].position.z = 0.045 - gait * 0.082;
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
        drop.position.lerpVectors(player.root.position, flowerPosition, 0.26 + t * 0.74);
        drop.position.x += Math.sin(i * 6.7) * t * 0.17;
        drop.position.z += Math.cos(i * 6.7) * t * 0.17;
        drop.position.y = THREE.MathUtils.lerp(0.84, 0.17, t) + Math.sin(t * Math.PI) * 0.46;
      }
      if (age >= bloomTime) {
        wateringSince = null;
        bloomSince = time;
        player.can.visible = false;
        for (const drop of drops) drop.visible = false;
        updateQuest({ stage: "reward" });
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
    const narrow = viewportWidth < viewportHeight;
    cameraTarget.x = (narrow ? 0.22 : -0.24) + player.root.position.x * (narrow ? 0.42 : 0.20);
    cameraTarget.y = narrow ? 0.76 : 0.60;
    cameraTarget.z = 0.12 + player.root.position.z * (narrow ? 0.39 : 0.22);
    softFollow.lerp(cameraTarget, 1 - Math.exp(-delta * 3.2));
    camera.position.copy(softFollow).add(cameraOffset);
    camera.lookAt(softFollow);
    camera.updateMatrixWorld();

    for (const target of targets) {
      if (!target.button.hidden) positionTarget(target);
    }
  }

  function positionTarget(target) {
    projected.set(target.position.x, target.height, target.position.z).project(camera);
    const x = THREE.MathUtils.clamp(Math.round((projected.x + 1) * viewportWidth / 2), 76, viewportWidth - 76);
    const y = Math.round((1 - projected.y) * viewportHeight / 2);
    target.button.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
  }

  resize();
  window.addEventListener("resize", resize);
  showQuestObjects();
  updateGuide();
  updateCamera(0);
  let previous = performance.now();
  renderer.setAnimationLoop(now => {
    const delta = Math.min((now - previous) / 1000, 0.05);
    previous = now;
    time += delta;
    updatePlayer(delta);
    updateFlower();
    updateGuide();
    updateCamera(delta);
    const ambientTime = reducedMotion.matches ? 0 : time;
    moth.position.y = 0.81 + Math.sin(ambientTime * 2.4) * 0.075;
    moth.rotation.z = Math.sin(ambientTime * 1.8) * 0.04;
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
