import * as THREE from "three";
import { box, group, mesh, oval, stem, makeTree, grassMaterial, radialTexture } from "./garden.js";
import { grove, groveTrees, trailLamp, mistdrop, trailOpen } from "./trail.js";

export function makeGrove(scene, patch) {
  const land = group(scene, 0, 0, 0);
  const gold = new THREE.MeshBasicMaterial({ color: 0xffd77a });
  const water = new THREE.MeshStandardMaterial({ color: 0x4bc4cf, roughness: 0.3 });
  const turf = grassMaterial();
  const disk = new THREE.CylinderGeometry(1, 1, 1, 64);
  const { x, z, rx, rz } = grove;
  mesh(land, disk, 0xe6bd88, x, -0.33, z, rx + 0.2, 0.56, rz + 0.2);
  mesh(land, disk, turf, x, -0.14, z, rx, 0.28, rz);
  mesh(land, box, turf, 6.92, -0.125, -14.15, 3.16, 0.27, 4.5);
  mesh(land, box, water, 10, 0.026, -16.4, 3.2, 0.022, 7.4);
  mesh(land, disk, water, 10, 0.025, -20.4, 2.48, 0.04, 2.04);
  for (let i = 0; i < 11; i++) {
    mesh(land, box, i % 2 ? 0xcb8051 : 0xe4a86e, 8.2 + i * 0.36, 0.09, -16.8, 0.34, 0.12, 1.66);
  }
  for (const side of [-1, 1]) {
    mesh(land, box, 0x93553c, 10, 0.45, -16.8 + side * 0.8, 3.94, 0.08, 0.08);
    for (const edge of [-1, 1]) mesh(land, box, 0x794838, 10 + edge * 1.86, 0.31, -16.8 + side * 0.8, 0.14, 0.62, 0.14);
  }

  // The upper cascade empties onto a rock shelf above the lower curtain.
  for (let i = -4; i <= 4; i++) {
    const height = 3.8 - Math.abs(i) * 0.53 + Math.cos(i * 3) * 0.19;
    const px = 10 + i * 0.87, pz = -22.9 + Math.abs(i) * 0.32;
    oval(land, i % 2 ? 0x717e83 : 0x83918b, px, 0, pz, 1.13, height, 1.17);
    oval(land, i % 2 ? 0x719855 : 0x94b966, px, height * 0.93, pz, 0.75, 0.32, 0.69);
  }
  for (let i = 0; i < 16; i++) {
    const angle = Math.PI * (i / 15 * 1.18 - 0.09);
    const px = 10 + 2.53 * Math.cos(angle), pz = -20.4 + 2.03 * Math.sin(angle);
    if (Math.abs(px - 10) < 1.6) continue;
    oval(land, i % 2 ? 0x768a83 : 0xadb5a4, px, 0.09, pz, 0.32, 0.21, 0.31);
  }
  const streams = [];
  const foam = new THREE.MeshBasicMaterial({ color: 0xddffff });
  for (const [base, top, depth, width] of [[1.46, 3.63, -21.85, 1.45], [0, 1.55, -20.94, 2.18]]) {
    mesh(land, box, water, 10, top, depth - 0.41, width, 0.14, 0.94);
    mesh(land, box, 0x77ddec, 10, (base + top) / 2, depth, width, top - base, 0.2);
    for (let i = 0; i < 7; i++) {
      const px = 10 + width * (i / 6 - 0.5);
      oval(land, i % 2 ? 0x91e3f1 : 0x68c8e4, px, (base + top) / 2, depth + 0.06,
        width * 0.105, (top - base) * 0.55, 0.16);
    }
    for (let i = 0; i < 12; i++) {
      const px = 10 + width * (i / 11 - 0.5);
      const drop = oval(land, foam, px, top, depth + 0.23, 0.036, 0.18, 0.043);
      streams.push({ drop, base, top });
      oval(land, foam, px, base + 0.1, depth + 0.14, 0.19, 0.12 + i % 3 * 0.05, 0.22);
    }
  }
  const pines = [0x326856, 0x508957, 0x8cab5a];
  for (const [px, pz] of groveTrees) {
    makeTree(land, px, pz, 1.43, pines, true);
  }
  for (let i = 0; i < 13; i++) {
    const x = 12.25 + i * 0.53;
    const z = -16.75 - i * 0.1 + Math.sin(i * 0.5) * 0.38;
    oval(land, i % 2 ? 0xc5b89e : 0xddcaab, x, 0.023, z, 0.28, 0.028, 0.21);
  }
  for (let i = 0; i < 13; i++) {
    const pz = -11.9 - i * 0.63, px = 7.1 + Math.sin(i * 0.47) * 0.32;
    oval(land, i % 2 ? 0xdfbd88 : 0xeace9b, px, 0.027, pz, 0.64, 0.025, 0.4);
    if (i % 2) {
      mesh(land, box, 0x986846, px - 0.88, 0.19, pz, 0.1, 0.4, 0.1);
      oval(land, gold, px - 0.88, 0.44, pz, 0.12, 0.16, 0.12);
    }
  }
  for (let i = 0; i < 24; i++) {
    const px = (i % 2 ? 13.25 : 5.47) + 0.36 * Math.cos(i * 2);
    const pz = -20.7 + (i % 12) * 0.43 + (i >= 12 ? 0.15 : 0);
    oval(land, 0x6ca766, px, 0.11, pz, 0.23, 0.18, 0.2);
    oval(land, gold, px, 0.31, pz, 0.105, 0.075, 0.105);
  }
  const markers = group(scene, 0, 0, 0);
  for (let i = 0; i < 12; i++) {
    const pz = -1.45 - 0.82 * i;
    oval(markers, 0xf6dda6, 7.61 + 0.18 * Math.sin(i), 0.037, pz, 0.23, 0.04, 0.16);
  }
  const lamp = group(scene, trailLamp.x, 0, trailLamp.z);
  mesh(lamp, box, 0x824d34, -0.24, 1, 0, 0.15, 2, 0.15);
  mesh(lamp, box, 0xb67e45, 0.1, 1.95, 0, 0.94, 0.13, 0.15);
  const glass = new THREE.MeshBasicMaterial();
  mesh(lamp, box, glass, 0.32, 1.43, 0, 0.43, 0.59, 0.43);
  mesh(lamp, stem, 0x784433, 0.32, 1.79, 0, 0.4, 0.27, 0.4);
  mesh(lamp, box, 0x784433, 0.32, 1.1, 0, 0.56, 0.1, 0.56);
  const drop = group(land, mistdrop.x, 0, mistdrop.z);
  const gem = mesh(drop, new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: 0xe7afff }), 0, 0.65, 0, 0.32, 0.51, 0.32);
  for (const side of [-1, 1]) oval(drop, 0x62ac68, side * 0.26, 0.21, 0, 0.15, 0.39, 0.19).rotation.z = -side * 0.94;
  const sparkle = new THREE.Sprite(new THREE.SpriteMaterial({
    map: radialTexture("236,186,255", 0.9, 0.45), transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  sparkle.scale.set(1.6, 1.6, 1);
  drop.add(sparkle);
  const haze = new THREE.SpriteMaterial({ map: radialTexture("221,247,255", 0, 0.55), transparent: true, depthWrite: false });
  const fog = Array.from({ length: 12 }, () => {
    const sprite = new THREE.Sprite(haze);
    sprite.scale.set(4, 2.5, 1);
    scene.add(sprite);
    return sprite;
  });
  function animate(t) {
    const open = trailOpen(patch.trail);
    markers.visible = patch.trail !== "waiting";
    land.visible = open;
    drop.visible = patch.trail === "lit";
    glass.color.setHex(open ? 0xffd166 : patch.trail === "ready" ? 0xf6a96e : 0x526179);
    fog.forEach((sprite, i) => {
      sprite.position.set((open ? 10 : 7) + Math.cos(i * 2 + t * 0.4) * 1.5,
        0.59 + 0.34 * Math.sin(t + i), (open ? -20.8 : -14.7) + Math.sin(i) * 0.85);
    });
    haze.opacity = open ? 0.22 : 0.85;
    if (!open) return;
    gem.rotation.y = t;
    gem.position.y = 0.72 + Math.sin(t * 2) * 0.12;
    sparkle.position.y = gem.position.y;
    streams.forEach(({ drop, base, top }, i) => {
      drop.position.y = top - (top - base) * ((t * 1.12 + i * 0.37) % 1) ** 2;
    });
  }
  animate(0);
  return { lamp, drop, animate };
}
