import * as THREE from "three";
import { plantingSpots } from "./quest.js";

import { island, market, marketPath, creek, doorway, elevation, trees, bloom, gardenBridge, treasures } from "./island.js";
export const pond = { x: -3.9, z: -0.7, width: 2.55, depth: 1.82 };

const ball = new THREE.SphereGeometry(1, 14, 10);
const box = new THREE.BoxGeometry();
const disk = new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2);
const stem = new THREE.CylinderGeometry(0.72, 1, 1, 9);
const materials = new Map();
let seed = 42;

function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}

function material(color) {
  if (!materials.has(color)) {
    materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.94 }));
  }
  return materials.get(color);
}

function mesh(parent, geometry, color, x, y, z, sx, sy, sz) {
  const part = new THREE.Mesh(geometry, typeof color === "number" ? material(color) : color);
  part.position.set(x, y, z);
  part.scale.set(sx, sy, sz);
  parent.add(part);
  return part;
}

function oval(parent, color, x, y, z, sx, sy, sz) {
  return mesh(parent, ball, color, x, y, z, sx, sy, sz);
}

function group(parent, x, y, z) {
  const model = new THREE.Group();
  model.position.set(x, y, z);
  parent.add(model);
  return model;
}

function radialTexture(color, innerAlpha, middleAlpha) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, `rgba(${color},${innerAlpha})`);
  gradient.addColorStop(0.38, `rgba(${color},${middleAlpha})`);
  gradient.addColorStop(1, `rgba(${color},0)`);
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const shadowMaterial = new THREE.MeshBasicMaterial({
  map: radialTexture("24,38,47", 0.52, 0.32),
  transparent: true,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -1,
});

function shadow(parent, x, z, width, depth) {
  return mesh(parent, disk, shadowMaterial, x, 0.012, z, width, 1, depth);
}

function grassMaterial() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const context = canvas.getContext("2d");
  const color = context.createLinearGradient(0, 0, 512, 512);
  color.addColorStop(0, "#71896d");
  color.addColorStop(0.5, "#627f64");
  color.addColorStop(1, "#496f62");
  context.fillStyle = color;
  context.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4800; i++) {
    context.fillStyle = i % 2 ? "#cad09427" : "#243f421d";
    const size = 1 + random() * 2;
    context.fillRect(random() * 512, random() * 512, size, size);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map, roughness: 1 });
}

function makeTree(parent, x, z, height, colors, pine = false) {
  const tree = group(parent, x, 0, z);
  tree.scale.setScalar(height);
  shadow(tree, 0.29, 0.28, 1.17, 0.85);
  const trunk = mesh(tree, stem, 0x69534d, 0, 0.51, 0, 0.14, 1.07, 0.15);
  trunk.rotation.z = -0.07;
  if (pine) {
    for (let i = 0; i < 3; i++) {
      mesh(tree, pineShape, colors[i], 0.05, 0.84 + 0.4 * i, 0, 0.83 - 0.19 * i, 0.81, 0.78 - 0.19 * i);
    }
    return;
  }

  oval(tree, colors[0], -0.35, 1.28, 0.06, 0.65, 0.59, 0.61);
  oval(tree, colors[1], 0.32, 1.42, -0.04, 0.70, 0.69, 0.67);
  oval(tree, colors[2], -0.14, 1.77, -0.10, 0.61, 0.56, 0.56);
  oval(tree, colors[2], 0.27, 1.28, 0.44, 0.42, 0.37, 0.37);
  for (let i = 0; i < 5; i++) {
    const angle = i * 1.41;
    oval(tree, 0xe4a481, Math.cos(angle) * 0.63, 1.49 + 0.16 * Math.sin(i * 1.7), Math.sin(angle) * 0.60, 0.065, 0.072, 0.065);
  }
}

const pineShape = new THREE.LatheGeometry([
  new THREE.Vector2(0, -0.50),
  new THREE.Vector2(0.66, -0.45),
  new THREE.Vector2(0.95, -0.36),
  new THREE.Vector2(1, -0.25),
  new THREE.Vector2(0.76, -0.07),
  new THREE.Vector2(0.47, 0.17),
  new THREE.Vector2(0.28, 0.43),
  new THREE.Vector2(0.12, 0.58),
  new THREE.Vector2(0, 0.62),
], 13);

function makePond(world) {
  const { x, z, width, depth } = pond;
  mesh(world, disk, 0x53695d, x, 0.022, z, width + 0.30, 1, depth + 0.30);
  mesh(world, disk, 0x8d9d80, x, 0.030, z, width + 0.14, 1, depth + 0.16);
  mesh(world, disk, 0x2d6b70, x, 0.038, z, width, 1, depth);
  mesh(world, disk, 0x3f8083, x + 0.19, 0.044, z - 0.02, width * 0.87, 1, depth * 0.86);

  for (let i = 0; i < 23; i++) {
    if (i % 5 === 3) continue;
    const angle = i * Math.PI * 2 / 23;
    const size = 0.14 + random() * 0.16;
    const stone = oval(world, i % 3 ? 0x809188 : 0xa2a093, x + Math.cos(angle) * (width + 0.11), size * 0.22, z + Math.sin(angle) * (depth + 0.11), size * 1.2, size * 0.57, size);
    stone.rotation.y = -angle;
  }

  for (const [px, pz, size] of [[-0.98, 0.56, 0.32], [-1.33, 0.28, 0.24], [1.1, -0.78, 0.33], [0.67, -1.12, 0.21]]) {
    oval(world, 0x7aa066, x + px, 0.059, z + pz, size, 0.033, size * 0.8);
  }
  for (let i = 0; i < 6; i++) {
    const angle = i * Math.PI / 3;
    const petal = oval(world, 0xf7a7ad, x - 0.95 + Math.cos(angle) * 0.09, 0.117, z + 0.56 + Math.sin(angle) * 0.09, 0.125, 0.06, 0.063);
    petal.rotation.y = -angle;
  }
  oval(world, 0xffcc94, x - 0.95, 0.14, z + 0.56, 0.074, 0.042, 0.074);

  const rippleMaterial = new THREE.MeshBasicMaterial({ color: 0xadd5c8, transparent: true, opacity: 0.33, depthWrite: false });
  const rippleGeometry = new THREE.RingGeometry(0.965, 1, 48).rotateX(-Math.PI / 2);
  return [[0.29, 0.40], [-0.45, -0.40], [1.52, 0.34]].map(([px, pz]) =>
    mesh(world, rippleGeometry, rippleMaterial.clone(), x + px, 0.064, z + pz, 0.3, 1, 0.25));
}

function makeLantern(world, x, z, height) {
  const post = group(world, x, 0, z);
  shadow(post, 0, 0, 0.42, 0.36);
  mesh(post, box, 0x684d42, 0, height * 0.43, 0, 0.14, height * 0.86, 0.14);
  mesh(post, box, 0x855e4c, 0, height * 0.83, 0, 0.38, 0.09, 0.38);
  mesh(post, box, new THREE.MeshBasicMaterial({ color: 0xffcd87 }), 0, height, 0, 0.28, height * 0.32, 0.28);
  const cap = mesh(post, stem, 0x765145, 0, height * 1.2, 0, 0.28, 0.22, 0.28);
  cap.rotation.y = Math.PI * 0.25;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: radialTexture("255,184,95", 0, 0.22),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  halo.scale.set(1.44, 1.44, 1);
  halo.position.y = height;
  post.add(halo);
}

export function makeGarden(world) {
  const ground = new THREE.CircleGeometry(1, 128).rotateX(-Math.PI / 2);
  // Concentric rings keep the hill slope smooth across the island.
  const terrain = new THREE.RingGeometry(0, 1, 128, 96).rotateX(-Math.PI / 2);
  const points = terrain.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i) * island.x;
    points.setXYZ(i, x, elevation(x), points.getZ(i) * island.z);
  }
  terrain.computeVertexNormals();
  const cliff = new THREE.CylinderGeometry(1, 1.01, 1, 128, 1, true);
  const rim = cliff.attributes.position;
  for (let i = 0; i < rim.count; i++) {
    const x = rim.getX(i) * island.x;
    rim.setXYZ(i, x, rim.getY(i) > 0 ? elevation(x) : -0.1, rim.getZ(i) * island.z);
  }
  cliff.computeVertexNormals();
  world.add(new THREE.Mesh(cliff, material(0xb18a68)));
  const turf = grassMaterial();
  turf.map.wrapS = turf.map.wrapT = THREE.MirroredRepeatWrapping;
  turf.map.repeat.set(3, 2);
  world.add(new THREE.Mesh(terrain, turf));
  mesh(world, ground, 0xada583, 0, -0.04, 0, island.x + 0.38, 1, island.z + 0.38);
  mesh(world, ground, 0x477681, 0, -0.12, 0, 70, 1, 70);

  for (let i = 0; i < 14; i++) {
    const angle = 0.39 * i + 0.4;
    const radius = 0.91 + random() * 0.05;
    const x = Math.cos(angle) * island.x * radius;
    const z = Math.sin(angle) * island.z * radius;
    oval(world, i % 2 ? 0x6e7c73 : 0x92948a, x, 0.04, z, 0.28 + random() * 0.22, 0.14 + random() * 0.17, 0.21 + random() * 0.18);
  }

  const ripples = makePond(world);

  for (let i = 0; i < 11; i++) {
    const z = 4.7 - i * 0.43;
    const x = -1.25 + i * 0.21 + Math.sin(i * 0.65) * 0.24;
    const stone = oval(world, i % 2 ? 0xb4ac8d : 0x9fa197, x, 0.022, z, 0.40 + random() * 0.24, 0.047, 0.19 + random() * 0.11);
    stone.rotation.y = (random() - 0.5) * 1.15;
  }

  const meadowTrees = [
    [-6.0, -3.35, 1.06, [0x4f7772, 0x628c80, 0x8da68a], true],
    [-4.7, -4.65, 1.48, [0x3f656b, 0x59817a, 0x7c9c85], true],
    [-2.35, -4.8, 1.58, [0x68848a, 0x7b9697, 0xa0aca0]],
    [-0.1, -5.2, 1.10, [0x4b7273, 0x658d80, 0x8fa68b], true],
    [2.3, -4.95, 1.24, [0x6d8c79, 0x88a08b, 0xa3b398]],
    [4.85, -3.7, 1.55, [0x817c94, 0xa092a0, 0xb9a3a4]],
    [6.6, -2.2, 1.08, [0x4e7472, 0x64877a, 0x89a38b], true],
    [-6.2, 2.15, 0.92, [0x5e8a84, 0x83a199, 0xa1b2a0]],
    [6.55, 2.0, 0.89, [0x527f77, 0x75a093, 0x94af98]],
  ];
  for (const tree of meadowTrees) makeTree(world, ...tree);

  const bench = group(world, 4.65, 0, 1.5);
  bench.rotation.y = -0.41;
  shadow(bench, 0, 0, 1.09, 0.66);
  for (const x of [-0.62, 0.62]) {
    mesh(bench, box, 0x6d5551, x, 0.20, 0.10, 0.15, 0.4, 0.43);
    mesh(bench, box, 0x6d5551, x, 0.52, -0.22, 0.13, 1.03, 0.13);
  }
  for (const z of [-0.13, 0.075, 0.28]) mesh(bench, box, 0xb98a6d, 0, 0.43, z, 1.65, 0.107, 0.192);
  for (const y of [0.72, 0.93]) mesh(bench, box, 0xb98a6d, 0, y, -0.22, 1.65, 0.16, 0.095);

  makeLantern(world, -2.18, 2.68, 0.88);
  makeLantern(world, 3.08, -2.70, 0.92);

  const grass = group(world, 0, 0, 0);
  for (let i = 0; i < 46; i++) {
    const x = (random() * 2 - 1) * 8.1;
    const z = (random() * 2 - 1) * 5.9;
    if ((x / 8.1) ** 2 + (z / 6) ** 2 > 1 || Math.abs(x) < 1.0 ||
      ((x - pond.x) / 2.8) ** 2 + ((z - pond.z) / 2.12) ** 2 < 1 ||
      plantingSpots.some(spot => Math.hypot(x - spot.x, z - spot.z) < 1.25)) continue;
    const patch = group(grass, x, 0, z);
    patch.rotation.y = random() * Math.PI;
    for (let j = -1; j <= 1; j++) {
      const blade = oval(patch, i % 2 ? 0x8eaa80 : 0x486f62, j * 0.085, 0.08, 0, 0.039, 0.15 - Math.abs(j) * 0.031, 0.035);
      blade.rotation.z = -j * 0.44;
    }
  }

  for (const [x, z] of [[-5.65, 2.55], [4.14, -2.89], [5.50, 2.73], [-3.64, -3.43]]) {
    for (let i = 0; i < 3; i++) {
      const size = 0.12 + i * 0.044;
      const px = x + i * 0.21;
      const pz = z + Math.sin(i * 2.2) * 0.17;
      oval(world, 0xe6ceb2, px, size * 0.57, pz, size * 0.25, size * 0.67, size * 0.25);
      oval(world, i % 2 ? 0xd89093 : 0xdbad83, px, size * 1.13, pz, size * 0.82, size * 0.48, size * 0.77);
    }
  }
  return ripples;
}

export function makePlantingSpot(world, { x, z }) {
  const bed = group(world, x, 0, z);
  mesh(bed, disk, 0x597b62, 0, 0.008, 0, 1.04, 1, 0.82);
  oval(bed, 0x80695c, 0, 0.021, 0, 0.72, 0.10, 0.55);
  for (let i = 0; i < 9; i++) {
    const angle = i * Math.PI * 2 / 9;
    const pebble = oval(bed, i % 2 ? 0xb1b39c : 0x939b8b, Math.cos(angle) * 0.81, 0.041, Math.sin(angle) * 0.64, 0.155, 0.072, 0.122);
    pebble.rotation.y = -angle;
  }
  const ring = mesh(bed, new THREE.RingGeometry(0.962, 1, 48).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xf7d999 }), 0, 0.03, 0, 1.05, 1, 0.82);
  ring.visible = false;
  return ring;
}

export function makeFlower(world) {
  const plant = group(world, 0, 0, 0);
  const stalk = group(plant, 0, 0.09, 0);
  mesh(stalk, stem, 0x477c61, 0, 0.46, 0, 0.062, 0.92, 0.062);
  oval(stalk, 0x6eaa77, -0.20, 0.29, 0, 0.25, 0.082, 0.12).rotation.z = -0.42;
  oval(stalk, 0x9db982, 0.17, 0.49, 0.03, 0.22, 0.080, 0.115).rotation.z = 0.49;
  const bud = oval(stalk, 0xe8a18a, 0, 0.94, 0, 0.20, 0.28, 0.19);
  oval(bud, 0xffc8a7, 0, 0.56, 0.15, 0.64, 0.43, 0.65);

  const bloom = group(stalk, 0, 1.0, 0);
  bloom.rotation.x = 0.28;
  const petals = new THREE.MeshStandardMaterial({ color: 0xffcd9b, emissive: 0xff9858, emissiveIntensity: 0.55, roughness: 0.55 });
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    const radial = group(bloom, 0, 0, 0);
    radial.rotation.y = angle;
    oval(radial, petals, 0.27, 0.07, 0, 0.28, 0.10, 0.13).rotation.z = 0.3;
  }
  oval(bloom, new THREE.MeshBasicMaterial({ color: 0xffedb0 }), 0, 0.11, 0, 0.21, 0.105, 0.21);
  bloom.visible = false;

  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: radialTexture("255,180,93", 0.65, 0.32),
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
  }));
  glow.position.y = 1.14;
  glow.scale.set(3.05, 3.05, 1);
  glow.visible = false;
  plant.add(glow);
  const light = new THREE.PointLight(0xffbb72, 0, 4.7, 2);
  light.position.y = 0.9;
  plant.add(light);
  return { plant, stalk, bud, bloom, glow, light, petals };
}

export function makeMoth(world, { x, z }) {
  shadow(world, x, z, 0.84, 0.55);
  const body = group(world, x, 0.81, z);
  oval(body, 0xab7896, 0, -0.03, 0, 0.25, 0.31, 0.20);
  for (const side of [-1, 1]) {
    const wing = group(body, side * 0.15, 0.03, -0.13);
    oval(wing, 0xb999c6, side * 0.32, 0.14, 0, 0.41, 0.23, 0.07).rotation.z = side * 0.56;
    oval(wing, 0xceacd1, side * 0.26, -0.09, 0.02, 0.32, 0.20, 0.072).rotation.z = side * -0.37;
    oval(wing, 0xeec5bf, side * 0.40, 0.20, 0.065, 0.10, 0.084, 0.023);
    const antenna = mesh(body, stem, 0x7a516b, side * 0.13, 0.55, 0.033, 0.026, 0.24, 0.026);
    antenna.rotation.z = side * -0.42;
    oval(body, 0xefbea6, side * 0.18, 0.66, 0.033, 0.051, 0.056, 0.049);
  }
  oval(body, 0xedd0be, 0, 0.25, 0.12, 0.27, 0.26, 0.23);
  for (const side of [-1, 1]) {
    oval(body, 0x443448, side * 0.091, 0.25, 0.334, 0.024, 0.033, 0.013);
    oval(body, 0xda909b, side * 0.146, 0.17, 0.311, 0.043, 0.023, 0.016);
  }
  return body;
}

export function makeSeed(world, { x, z }) {
  const seedling = group(world, x, 0, z);
  shadow(seedling, 0, 0, 0.43, 0.33);
  const kernel = oval(seedling, 0xe9ab70, 0, 0.28, 0, 0.208, 0.27, 0.165);
  kernel.rotation.z = -0.31;
  oval(seedling, 0xffd9a0, -0.052, 0.36, 0.115, 0.076, 0.145, 0.064).rotation.z = -0.31;
  oval(seedling, 0x8cab76, 0.10, 0.54, 0, 0.125, 0.049, 0.07).rotation.z = 0.62;
  return seedling;
}

export function makeGiftLantern(world) {
  const lantern = group(world, 0, 0, 0);
  shadow(lantern, 0, 0, 0.57, 0.54);
  const frame = new THREE.CylinderGeometry(1, 1.14, 1, 6);
  mesh(lantern, frame, 0x77535d, 0, 0.13, 0, 0.29, 0.21, 0.29);
  mesh(lantern, frame, new THREE.MeshBasicMaterial({ color: 0xffcc86 }), 0, 0.37, 0, 0.23, 0.33, 0.23);
  for (let i = 0; i < 6; i++) {
    const angle = i * Math.PI / 3;
    mesh(lantern, box, 0x986375, Math.sin(angle) * 0.245, 0.37, Math.cos(angle) * 0.245, 0.038, 0.39, 0.038);
  }
  mesh(lantern, stem, 0x986375, 0, 0.57, 0, 0.34, 0.18, 0.34);
  mesh(lantern, new THREE.TorusGeometry(0.09, 0.027, 8, 20), 0xca8a82, 0, 0.72, 0, 1, 1, 1);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: radialTexture("255,162,74", 0, 0.27),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  halo.position.y = 0.37;
  halo.scale.set(1.85, 1.85, 1);
  lantern.add(halo);
  return lantern;
}

export function makeSparks(world) {
  const glow = radialTexture("255,220,128", 1, 0.44);
  return Array.from({ length: 24 }, () => {
    const mote = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    const angle = random() * Math.PI * 2;
    const radius = 0.35 + random() * 0.60;
    const height = 0.24 + random() * 2.8;
    const size = 0.09 + random() * 0.20;
    mote.scale.set(size, size, 1);
    world.add(mote);
    return { mote, angle, radius, height };
  });
}

export function makePip(world, spot) {
  const frog = group(world, spot.x, 0, spot.z);
  shadow(frog, 0, 0, 0.78, 0.52);
  oval(frog, 0x78b788, 0, 0.31, 0, 0.39, 0.34, 0.29);
  oval(frog, 0xffe5ae, 0, 0.30, 0.16, 0.31, 0.25, 0.18);
  oval(frog, 0x8cc888, 0, 0.62, 0, 0.49, 0.32, 0.35);
  for (const side of [-1, 1]) {
    oval(frog, 0x76ac75, side * 0.31, 0.12, 0.11, 0.2, 0.12, 0.24);
    oval(frog, 0x94cc83, side * 0.26, 0.83, 0.07, 0.19, 0.21, 0.18);
    oval(frog, 0x302842, side * 0.25, 0.88, 0.21, 0.083, 0.11, 0.068);
    oval(frog, 0xfff5dc, side * 0.25 - 0.018, 0.93, 0.264, 0.026, 0.028, 0.025);
    oval(frog, 0xff9b88, side * 0.27, 0.66, 0.295, 0.075, 0.04, 0.025);
  }
  oval(frog, 0x584140, 0, 0.63, 0.345, 0.067, 0.024, 0.017);
  return frog;
}

export function makeFirefly(world, spot) {
  const bug = group(world, spot.x, 0.8, spot.z);
  const gold = new THREE.MeshBasicMaterial({ color: 0xffef85 });
  oval(bug, gold, 0, 0, 0, 0.14, 0.18, 0.14);
  oval(bug, 0x663e44, 0, 0.15, 0, 0.125, 0.11, 0.1);
  for (const side of [-1, 1]) {
    oval(bug, 0xffecc8, side * 0.17, 0.11, 0, 0.16, 0.074, 0.06).rotation.z = side * 0.55;
  }
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: radialTexture("255,198,62", 0.75, 0.37),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  halo.scale.set(1.65, 1.65, 1);
  bug.add(halo);
  return bug;
}

export function makePicnic(world) {
  const picnic = group(world, 0, 0, 0);
  const checks = [0xd86870, 0xffaaa0, 0xffe7bf];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 7; col++) {
      mesh(picnic, box, checks[row % 2 + col % 2], (col - 3) * 0.23, 0.09, (row - 2) * 0.23, 0.231, 0.025, 0.231);
    }
  }
  oval(picnic, 0xffefd9, 0.32, 0.12, 0.1, 0.29, 0.05, 0.27);
  for (const x of [0.23, 0.42]) {
    oval(picnic, 0xff635d, x, 0.23, 0.1, 0.105, 0.12, 0.11);
    oval(picnic, 0x74ac59, x, 0.35, 0.1, 0.09, 0.028, 0.05);
  }
  mesh(picnic, stem, 0xc5854f, -0.31, 0.28, -0.06, 0.3, 0.32, 0.3);
  mesh(picnic, new THREE.TorusGeometry(0.2, 0.035, 8, 20), 0xf4b974, -0.31, 0.45, -0.06, 1, 1, 1);
  return picnic;
}

// Batch repeated pieces of the landscape into one draw per shape and material.
function batchScenery(world, scenery) {
  scenery.updateMatrixWorld();
  const batches = new Map();
  scenery.traverse(part => {
    if (!part.isMesh) return;
    const key = part.geometry.id + "/" + part.material.id;
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(part);
  });
  for (const parts of batches.values()) {
    const batch = new THREE.InstancedMesh(parts[0].geometry, parts[0].material, parts.length);
    parts.forEach((part, i) => batch.setMatrixAt(i, part.matrixWorld));
    world.add(batch);
  }
}

function makeBloomIsle(world, scenery) {
  const { x, z, rx, rz } = bloom;
  const y = elevation(x);
  const land = group(scenery, x, y, z);
  const turf = grassMaterial();
  const circle = new THREE.CircleGeometry(1, 72).rotateX(-Math.PI / 2);
  mesh(land, new THREE.CylinderGeometry(1, 1.04, 1, 72, 1, true), 0xb18a68,
    0, -(y + 0.1) / 2, 0, rx, y + 0.1, rz);
  mesh(land, circle, turf, 0, 0, 0, rx, 1, rz);
  mesh(land, circle, 0xe2ba88, 0, -y - 0.04, 0, rx + 0.38, 1, rz + 0.38);

  const bridge = gardenBridge;
  const length = Math.hypot(bridge.end - bridge.start, bridge.endX - bridge.x);
  const deck = group(scenery, bridge.x, y, bridge.start);
  const lamps = group(world, bridge.x, y, bridge.start);
  deck.rotation.y = lamps.rotation.y = Math.atan2(bridge.endX - bridge.x, bridge.end - bridge.start);
  for (let i = 0; i < 15; i++) {
    mesh(deck, box, i % 2 ? 0xd19a68 : 0xe0ad79, 0, -0.03, (i + 0.5) * length / 15,
      bridge.halfWidth * 2.15, 0.15, length / 15 - 0.008);
  }
  for (const side of [-1, 1]) {
    const edge = bridge.halfWidth * side;
    mesh(deck, box, 0xa6674d, edge, 0.52, length / 2, 0.12, 0.12, length);
    mesh(deck, box, 0x81513d, edge, -0.12, length / 2, 0.16, 0.22, length);
    mesh(deck, box, 0x895240, edge, 0.26, length / 2, 0.15, 0.8, 0.15);
    for (const end of [0, length]) makeLantern(lamps, edge, end, 0.89);
  }
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    oval(scenery, i % 2 ? 0xc69c73 : 0xe0ba8c, doorway.x + (bridge.x - doorway.x) * t,
      y + 0.02, 1.65 + t * (bridge.start - 1.9), 0.43, 0.052, 0.32);
  }
  const landing = oval(land, 0xd5b57b,
    bridge.endX - x + 0.58, 0.016, bridge.end - z + 1.35, 1.88, 0.012, 1.83);
  landing.rotation.y = 0.39;
  for (let i = 0; i < 5; i++) {
    oval(land, i % 2 ? 0xc9a671 : 0xe0c08a, -0.42 + 0.12 * i, 0.021, -2.06 + i * 0.59,
      0.55, 0.022, 0.35);
  }
  // A low flowering border leaves the view of the beds clear.
  for (let i = 0; i < 32; i++) {
    const a = i * Math.PI / 16;
    const px = Math.cos(a) * (rx - 0.26), pz = Math.sin(a) * (rz - 0.26);
    if (pz < 0 && Math.abs(x + px - bridge.endX) < 1.45) continue;
    oval(land, i % 2 ? 0x54885f : 0x6c9e61, px, 0.12, pz, 0.48, 0.28, 0.46);
    for (let j = 0; j < 5; j++) {
      const angle = j * Math.PI * 0.4;
      oval(land, i % 3 ? 0xffa8ae : 0xffefb5, px + 0.11 * Math.cos(angle), 0.4,
        pz + 0.11 * Math.sin(angle), 0.115, 0.058, 0.076).rotation.y = -angle;
    }
    oval(land, 0xffc45c, px, 0.44, pz, 0.084, 0.06, 0.084);
  }
}

export function makeIsland(world) {
  const scenery = new THREE.Group();
  const water = new THREE.MeshStandardMaterial({ color: 0x469eae, roughness: 0.37 });
  mesh(scenery, box, water, creek.x, 0, 0, creek.width, 0.04, 25.6);
  for (const side of [-1, 1]) {
    for (let i = -23; i <= 23; i++) {
      const x = creek.x + side * creek.width / 2;
      const z = i * 0.5;
      if (Math.abs(z) < 1.3 || Math.abs(z - creek.stones) < 0.6) continue;
      oval(scenery, i % 2 ? 0x8c9988 : 0xb0ad91, x, 0.035, z, 0.13 + random() * 0.22, 0.13, 0.34);
      if (i % 3 === 0) {
        for (let j = -1; j <= 1; j++) {
          oval(scenery, 0x86b873, x + side * 0.21, 0.23, z + j * 0.1, 0.055, 0.41, 0.065).rotation.x = j * 0.38;
        }
      }
    }
    for (const x of [8.1, 10, 11.9]) {
      mesh(scenery, box, 0x86584c, x, 0.35, side, 0.15, 0.76, 0.15);
      oval(scenery, 0xeac28a, x, 0.75, side, 0.12, 0.1, 0.12);
    }
    mesh(scenery, box, 0xb47954, 10, 0.57, side, 4, 0.11, 0.11);
  }
  for (let i = -6; i <= 6; i++) {
    mesh(scenery, box, i % 2 ? 0xd19a68 : 0xe0ad79, 10 + i * 0.32, 0.045, 0, 0.312, 0.1, 2.18);
  }
  for (let i = -2; i <= 2; i++) {
    oval(scenery, 0xc5bda2, 10 + i * 0.7, 0.025, creek.stones, 0.395, 0.095, 0.48);
  }
  const groves = [];
  for (const [x, z] of trees) {
    const forest = x < -7;
    const base = group(scenery, x, elevation(x), z);
    const colors = forest ? [0x345e60, 0x477b71, 0x76a47f] : [0x976a84, 0xd38e96, 0xf6b1a2];
    const crown = group(world, x, elevation(x), z);
    makeTree(crown, 0, 0, (forest ? 1.65 : 1.28) + random() * 0.66, colors, forest || x < 7);
    groves.push(crown);
    for (let j = 0; j < 4; j++) {
      const dx = 0.67 * Math.cos(j * 2);
      const dz = 0.77 * Math.sin(j * 2);
      oval(base, 0x578564, dx, 0.15, dz, 0.4, 0.29, 0.4);
      if (!forest) continue;
      const mushroom = group(base, dx * 1.65, 0, dz * 1.65);
      mesh(mushroom, stem, 0xffddb0, 0, 0.14, 0, 0.08, 0.25, 0.08);
      oval(mushroom, 0xe77860, 0, 0.28, 0, 0.22, 0.145, 0.22);
      oval(mushroom, 0xffe8bc, 0.065, 0.403, 0.05, 0.057, 0.025, 0.057);
    }
  }
  for (let i = -34; i <= 34; i++) {
    const x = i * 0.52;
    if (Math.abs(x) < 5.6 || Math.abs(x - 10) < 2.2) continue;
    const z = x < 0 ? Math.sin(x * 0.72) * 1.67 : Math.sin(x * 0.86) * 0.38;
    oval(scenery, i % 3 ? 0xc6b38a : 0xd7c39d, x, elevation(x) + 0.02, z, 0.34, 0.055, 0.52).rotation.z = Math.atan(elevation(x + 0.5) - elevation(x - 0.5));
  }
  makeBloomIsle(world, scenery);
  for (const { x, z } of marketPath) oval(scenery, 0xe0bd88, x, 0.021, z, 0.38, 0.052, 0.31);
  oval(scenery, 0xc7a379, market.x, 0.005, market.z + 0.48, 2.85, 0.045, 2.24);
  for (let i = 0; i < 220; i++) {
    const x = random() * 42 - 21;
    const z = random() * 22 - 11;
    if ((x / 22) ** 2 + (z / 13) ** 2 > 1 || Math.abs(x - 10) < 2 ||
      (Math.abs(x) < 6 && Math.abs(z) < 4) || Math.abs(z) < 0.9) continue;
    if (Math.abs(x - gardenBridge.x) < 1.5 && z > 1.5) continue;
    if (Math.hypot(x - market.x, z - market.z) < 2.9) continue;
    const patch = group(scenery, x, elevation(x), z);
    for (const side of [-1, 1]) {
      oval(patch, 0x8db36a, side * 0.09, 0.09, 0, 0.055, 0.18, 0.06).rotation.z = -side * 0.66;
    }
    if (i % 2) continue;
    for (let j = 0; j < 5; j++) {
      const a = j * Math.PI * 0.4;
      oval(patch, i % 4 ? 0xffbbad : 0xffefcf, Math.cos(a) * 0.09, 0.25, Math.sin(a) * 0.09, 0.075, 0.055, 0.075);
    }
    oval(patch, 0xffc450, 0, 0.29, 0, 0.073, 0.05, 0.073);
  }
  batchScenery(world, scenery);

  const currents = Array.from({ length: 54 }, () =>
    oval(world, 0x9ed9cf, 8.7 + random() * 2.6, 0.027, 0, 0.021, 0.01, 0.1 + random() * 0.26));
  const leaves = Array.from({ length: 24 }, () =>
    oval(world, 0xe8b870, -19 + random() * 11, 0, random() * 9 - 5, 0.096, 0.021, 0.047));
  const butterflies = [-16, -10, -4, 3, 7, 13, 17].map((x, i) => {
    const body = group(world, x, 0, 0);
    oval(body, 0x603c58, 0, 0, 0, 0.036, 0.035, 0.14);
    const wings = [-1, 1].map(side => {
      const wing = group(body, 0, 0, 0);
      oval(wing, i % 2 ? 0xff986b : 0xbca2ff, side * 0.13, 0, 0, 0.16, 0.025, 0.18);
      return wing;
    });
    // Keep the hill butterfly's whole orbit in front of the cottage.
    const z = Math.abs(x - doorway.x) < 3 ? doorway.z + 3 : 0;
    return { x, z, body, wings };
  });
  const glint = radialTexture("255,212,106", 0.8, 0.28);
  const acorns = treasures.map(({ x, z, color }) => {
    const fruit = group(world, x, 0, z);
    oval(fruit, new THREE.MeshBasicMaterial({ color }), 0, 0.36, 0, 0.21, 0.3, 0.21);
    oval(fruit, 0x93644b, 0, 0.57, 0, 0.26, 0.13, 0.26);
    mesh(fruit, stem, 0x795441, 0, 0.72, 0, 0.04, 0.2, 0.04);
    const sparkle = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glint, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    sparkle.scale.set(1.7, 1.7, 1);
    sparkle.position.y = 0.39;
    fruit.add(sparkle);
    return fruit;
  });
  function animate(time, player, delta) {
    // Lower foreground trees when they cover the walker from this camera angle.
    for (const tree of groves) {
      const dz = tree.position.z - player.z;
      const dx = tree.position.x - player.x - dz * 0.156;
      const inFront = dz > -0.2 && dz < 5 && Math.abs(dx) < 1.8;
      const scale = THREE.MathUtils.damp(tree.scale.x, inFront ? 0.23 : 1, 9, delta);
      tree.scale.setScalar(scale);
    }
    currents.forEach((part, i) => { part.position.z = (time * 0.93 + i * 4.37) % 24 - 12; });
    leaves.forEach((leaf, i) => {
      leaf.position.y = 4 - (time * 0.54 + i * 1.61) % 4;
      leaf.rotation.set(time + i, i + time * 2, Math.sin(time + i));
    });
    butterflies.forEach(({ x, z, body, wings }, i) => {
      const t = time + i * 2;
      body.position.set(x + Math.cos(t) * 0.77, elevation(x) + 1.12 + 0.3 * Math.sin(t * 2), z + Math.sin(t) * 1.8);
      body.rotation.y = -t;
      wings[0].rotation.z = Math.sin(t * 12) * 0.8;
      wings[1].rotation.z = -wings[0].rotation.z;
    });
  }
  return { acorns, animate };
}

export { grassMaterial, makeTree, radialTexture, group, mesh, oval, box, stem, shadow };
