import * as THREE from "three";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource-variable/fraunces/wght.css";
import "./style.css";
import { flowerPosition, makeFlower, makeGarden, makePlayer, makeSparks } from "./garden.js";
import { findRoute } from "./walking.js";

const canvas = document.querySelector("#garden");
const hint = document.querySelector("#hint");
const label = document.querySelector("#flower");
const water = document.querySelector("#water");

function startGame() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (error) {
    hint.textContent = "This browser couldn’t open the 3D garden.";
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
  const approach = flowerPosition.clone().add(new THREE.Vector3(-0.43, 0, 0.99));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let viewportWidth = 0;
  let viewportHeight = 0;
  let waypoints = [];
  let phase = "seeking";
  let hasWalked = false;
  let time = 0;
  let animationStart = 0;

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

  function updateGuide() {
    const near = player.root.position.distanceTo(flowerPosition) <= 1.52;
    const ready = phase === "seeking" && near;
    water.hidden = !ready;
    label.hidden = phase !== "seeking" || near;
    let message = "";
    if (phase === "bloomed") message = "You made the glowflower bloom!";
    if (phase === "seeking" && !ready) message = hasWalked ? "Find the glowflower." : "Tap the ground to walk.";
    if (hint.textContent !== message) hint.textContent = message;
  }

  function walkTo(destination) {
    if (phase === "watering") return;
    const path = findRoute(player.root.position, destination);
    if (!path.length) return;
    hasWalked = true;
    waypoints = path;
    marker.position.set(destination.x, 0.075, destination.z);
    markerStart = time;
    marker.visible = !reducedMotion.matches;
  }

  function goToFlower() {
    walkTo(approach);
  }

  canvas.addEventListener("pointerup", event => {
    if (!event.isPrimary || event.button !== 0) return;
    const rect = canvas.getBoundingClientRect();
    cursor.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2);
    raycaster.setFromCamera(cursor, camera);
    if (phase === "seeking") {
      projected.copy(flowerPosition).add(new THREE.Vector3(0, 0.65, 0)).project(camera);
      if (Math.hypot((projected.x - cursor.x) * rect.width, (projected.y - cursor.y) * rect.height) < 65) {
        goToFlower();
        return;
      }
    }
    if (raycaster.ray.intersectPlane(ground, tapped)) walkTo(tapped);
  });

  label.addEventListener("click", goToFlower);
  water.addEventListener("click", () => {
    if (phase !== "seeking" || player.root.position.distanceTo(flowerPosition) > 1.52) return;
    phase = "watering";
    animationStart = time;
    waypoints = [];
    marker.visible = false;
    direction.subVectors(flowerPosition, player.root.position);
    player.model.rotation.y = Math.atan2(direction.x, direction.z);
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
    if (phase === "watering") {
      const age = time - animationStart;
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
        phase = "bloomed";
        player.can.visible = false;
        flower.bud.visible = false;
        flower.bloom.visible = true;
        flower.glow.visible = true;
      }
    }
    if (phase === "bloomed") {
      const growth = reducedMotion.matches ? 1 : THREE.MathUtils.smoothstep(time - animationStart, 0.86, 1.45);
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

    if (!label.hidden) {
      projected.set(flowerPosition.x, 1.59, flowerPosition.z).project(camera);
      const x = Math.round((projected.x + 1) * viewportWidth / 2);
      const y = Math.round((1 - projected.y) * viewportHeight / 2);
      label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
    }
  }

  resize();
  window.addEventListener("resize", resize);
  updateGuide();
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
    for (const [i, ripple] of ripples.entries()) {
      const age = (ambientTime * 0.35 + i * 0.36) % 1;
      const radius = 0.18 + age * 0.51;
      ripple.scale.set(radius, 1, radius * 0.75);
      ripple.material.opacity = Math.sin(age * Math.PI) * 0.36;
    }
    for (const [i, { mote, angle, radius, height }] of sparks.entries()) {
      const lit = phase === "bloomed" && i < 12;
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
