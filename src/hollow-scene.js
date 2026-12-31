import * as THREE from "three";
import { box, group, makeTree, mesh, oval, radialTexture, stem } from "./garden.js";
import { hollowLane, hollowRegion, hollowTrees, moonflowerBed, moonflowerPatch, moonflowerGrowMs } from "./hollow.js";

function makeBloom(parent, x, z, size) {
  const root = group(parent, x, 0, z);
  root.scale.setScalar(size);
  mesh(root, stem, 0x497c6d, 0, 0.35, 0, 0.05, 0.7, 0.05);
  for (const side of [-1, 1]) {
    oval(root, 0x76b28d, side * 0.16, 0.31, 0, 0.27, 0.1, 0.15).rotation.z = side * 0.55;
  }
  const crown = group(root, 0, 0.72, 0);
  crown.rotation.x = 0.32;
  for (let i = 0; i < 6; i++) {
    const angle = i * Math.PI / 3;
    oval(crown, i % 2 ? 0xf5e9ff : 0xd8b8f2, Math.sin(angle) * 0.22, 0, Math.cos(angle) * 0.22,
      0.21, 0.085, 0.32).rotation.y = angle;
  }
  oval(crown, 0xffdf8c, 0, 0.06, 0, 0.18, 0.11, 0.18);
  return root;
}

export function makeHollow(scene) {
  const entrance = group(scene, moonflowerBed.x, 0, moonflowerBed.z);
  oval(entrance, 0xa87363, 0, 0.048, 0, 0.62, 0.115, 0.48);
  const flower = makeBloom(entrance, 0, 0, 1);
  const seedling = oval(entrance, 0x90c992, 0, 0.15, 0, 0.14, 0.23, 0.13);
  mesh(entrance, box, 0x71504e, 0.45, 0.84, -0.48, 0.16, 1.68, 0.17);
  mesh(entrance, box, 0x9c6b5e, 0.14, 1.65, -0.48, 0.7, 0.1, 0.15);
  const lantern = group(entrance, -0.17, 1.28, -0.48);
  const glass = new THREE.MeshStandardMaterial({ color: 0xbc9ac8, emissive: 0xffb4f4, emissiveIntensity: 0 });
  mesh(lantern, box, glass, 0, 0, 0, 0.34, 0.42, 0.34);
  mesh(lantern, stem, 0x795268, 0, 0.26, 0, 0.38, 0.22, 0.38);
  mesh(lantern, box, 0x795268, 0, -0.24, 0, 0.42, 0.1, 0.42);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: radialTexture("255,192,241", 0.6, 0.4), transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  lantern.add(glow);
  glow.scale.set(2.5, 2.5, 1);

  const vines = group(scene, hollowLane.left + 0.22, 0, hollowLane.center);
  for (let i = 0; i < 7; i++) {
    const z = -0.82 + i * 0.27;
    oval(vines, i % 2 ? 0x588565 : 0x42725e, 0, 0.43, z, 0.31, 0.84 + 0.2 * Math.sin(i), 0.38)
      .rotation.x = 0.19 * (i - 3);
    oval(vines, 0xa1bd77, -0.15, 0.58, z, 0.18, 0.12, 0.19);
  }

  const clearing = group(scene, 0, 0, 0);
  const { x, z, rx, rz } = hollowRegion;
  const disk = new THREE.CylinderGeometry(1, 1, 1, 64);
  mesh(clearing, disk, 0xe0b496, x, -0.32, z, rx + 0.16, 0.54, rz + 0.18);
  mesh(clearing, disk, 0x88ac80, x, -0.16, z, rx, 0.26, rz);
  oval(clearing, 0xa4bf92, x + 0.2, -0.028, z, 2.8, 0.012, 2.54);
  for (let i = 0; i < 9; i++) {
    const px = hollowLane.left + 0.23 + i * 0.37;
    oval(clearing, i % 2 ? 0xe8c6ab : 0xffdbb9, px, 0.006, hollowLane.center, 0.59, 0.075, hollowLane.halfWidth + 0.06);
    if (i % 2 === 0) {
      for (const side of [-1, 1]) {
        oval(clearing, 0xa06b71, px, 0.16, hollowLane.center + side * 0.77, 0.16, 0.33, 0.16);
        oval(clearing, 0xffdbbe, px, 0.34, hollowLane.center + side * 0.77, 0.18, 0.12, 0.18);
      }
    }
  }
  for (const tree of hollowTrees) {
    makeTree(clearing, tree.x, tree.z, tree.size, [0x715888, 0xa080b2, 0xcca9c7]);
  }
  for (const [dx, dz, size] of [[-1.8,2.37,0.43],[-1.18,2.53,0.28],[0.7,2.71,0.33]]) {
    oval(clearing, 0x9ba3ae, x + dx, 0.095, z + dz, size, size * 0.56, size * 0.85);
  }
  for (let i = 0; i < 16; i++) {
    const angle = i * 2.4;
    const radius = 1.7 + 0.25 * (i % 4);
    const px = x + Math.cos(angle) * radius, pz = z + Math.sin(angle) * radius;
    if (Math.hypot(px - moonflowerPatch.x, pz - moonflowerPatch.z) < 0.8) continue;
    oval(clearing, 0x689776, px, 0.035, pz, 0.24, 0.14, 0.16);
    oval(clearing, i % 2 ? 0xffe7d1 : 0xdebdff, px, 0.16, pz, 0.113, 0.12, 0.108);
  }
  const harvest = group(clearing, moonflowerPatch.x, 0, moonflowerPatch.z);
  oval(harvest, 0xa1948c, 0, 0.005, 0, 0.77, 0.14, 0.55);
  const bunch = group(harvest, 0, 0, 0);
  makeBloom(bunch, 0, -0.12, 1.03);
  makeBloom(bunch, -0.36, 0.13, 0.67);
  makeBloom(bunch, 0.36, 0.08, 0.81);
  for (const dx of [-0.35, 0.35]) oval(harvest, 0x659e81, dx, 0.16, 0.1, 0.38, 0.24, 0.25);

  function update(progress, visible, night, time, now = Date.now()) {
    const { stage, readyAt, nextPickAt } = progress;
    const open = stage === "open";
    entrance.visible = visible;
    vines.visible = visible && !open;
    clearing.visible = open;
    const growing = stage === "growing" ? THREE.MathUtils.clamp(1 - (readyAt - now) / moonflowerGrowMs, 0, 1) : 0;
    seedling.visible = stage === "dry" || stage === "growing";
    seedling.scale.y = 0.23 + growing * 0.35;
    flower.visible = open;
    glass.emissiveIntensity = open ? (night ? 1.15 : 0.45) : 0;
    glow.visible = open && night;
    glow.material.opacity = 0.62 + 0.13 * Math.sin(time * 2);
    bunch.visible = nextPickAt === null || now >= nextPickAt;
  }
  return { entrance, harvest, update };
}
