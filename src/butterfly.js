import * as THREE from "three";
import { group, mesh, oval, radialTexture } from "./garden.js";

export const catchRadius = 1.7;
const restSeconds = 7;
const flightSeconds = 2.4;
const perches = [
  new THREE.Vector3(14.55, 0.63, -19.05),
  new THREE.Vector3(16.15, 0.63, -20.1),
];

export function makeGroveButterfly(scene) {
  const garden = group(scene, 0, 0, 0);
  const root = group(garden, ...perches[0]);
  const wing = new THREE.MeshBasicMaterial({ color: 0xffa663 });
  const tips = new THREE.MeshBasicMaterial({ color: 0xffe9a1 });
  const body = 0x694552;
  oval(root, body, 0, 0, 0, 0.042, 0.047, 0.25);
  oval(root, body, 0, 0.02, -0.25, 0.064, 0.065, 0.07);
  const wings = [-1, 1].map(side => {
    const pivot = group(root, side * 0.035, 0, 0);
    oval(pivot, wing, side * 0.218, 0, -0.12, 0.25, 0.03, 0.2).rotation.y = side * 0.33;
    oval(pivot, wing, side * 0.16, 0, 0.11, 0.19, 0.027, 0.145);
    oval(pivot, tips, side * 0.31, 0.025, -0.16, 0.084, 0.016, 0.095);
    oval(pivot, body, side * 0.18, 0.027, 0.12, 0.04, 0.012, 0.044);
    return pivot;
  });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: radialTexture("255,219,125", 0.28, 0.2), depthWrite: false,
  }));
  halo.position.y = 0.035;
  halo.scale.set(1.05, 1.05, 1);
  root.add(halo);
  const ring = mesh(garden, new THREE.RingGeometry(0.35, 0.4, 32).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xffdc85 }), root.position.x, 0.025, root.position.z, 1, 1, 1);
  for (const perch of perches) {
    const flower = group(garden, perch.x, 0, perch.z);
    oval(flower, 0x50956a, 0, 0.25, 0, 0.057, 0.28, 0.057);
    oval(flower, 0x71ad67, 0.11, 0.19, 0, 0.16, 0.048, 0.08).rotation.z = 0.35;
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      oval(flower, 0xffbbad, Math.cos(angle) * 0.15, 0.5, Math.sin(angle) * 0.15, 0.115, 0.06, 0.115);
    }
    oval(flower, 0xf4bd55, 0, 0.54, 0, 0.1, 0.06, 0.1);
  }

  let perch = 0, elapsed = 0, resting = true;
  garden.visible = false;
  function hide() {
    root.visible = ring.visible = false;
  }
  function release() {
    resting = false;
    elapsed = 0;
  }
  function update(delta, unlocked, active, reducedMotion) {
    garden.visible = unlocked;
    if (!unlocked || !root.visible) return;
    if (active) elapsed += delta;
    if (resting && elapsed >= restSeconds) release();
    else if (!resting && elapsed >= flightSeconds) {
      perch = 1 - perch;
      elapsed = 0;
      resting = true;
    }
    const progress = elapsed / flightSeconds;
    root.position.copy(perches[perch]);
    if (!resting && !reducedMotion) {
      root.position.lerp(perches[1 - perch], progress);
      root.position.y += Math.sin(progress * Math.PI) * 1.03;
      root.position.x += Math.sin(progress * Math.PI * 2) * 0.28;
    }
    const angle = resting || reducedMotion ? 0.32 : 0.65 + Math.sin(elapsed * 25) * 0.62;
    wings[0].rotation.z = -angle;
    wings[1].rotation.z = angle;
    halo.visible = ring.visible = resting;
    ring.position.x = root.position.x;
    ring.position.z = root.position.z;
  }
  return { root, update, hide, get visible() { return garden.visible && root.visible; }, get resting() { return resting; } };
}
