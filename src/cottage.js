import { recipes } from "./recipes.js";
import { starShape } from "./gardener.js";
import * as THREE from "three";
import { group, mesh, oval, box, stem, shadow } from "./garden.js";
import { doorway, elevation } from "./island.js";

const wood = 0x94573f;
const honey = 0xc88758;
const ivory = 0xffe2ad;
const rose = 0xde7881;
const pine = 0x438479;
const glow = new THREE.MeshBasicMaterial({ color: 0xffdd8b });
const cylinder = new THREE.CylinderGeometry(1, 1, 1, 24);
const saveKey = "lantern-garden:cottage-v1";
const spots = [
  // Keep the five saved back-row indices, with a gap for the wardrobe.
  [-3.32, -2.37], [-1.99, -2.37], [0.66, -2.37], [1.99, -2.37], [3.32, -2.37],
  [-3.15, -0.48], [3.15, -0.48], [-3.15, 1.5], [3.15, 1.5],
  [-1.62, 2.47], [1.62, 2.47],
];
const defaults = [0, 4, 6, 7, 2];
const palettes = [
  [0xffe0af, 0x559d90, 0xe99178],
  [0xfabec3, 0xaa7eae, 0xffcf7a],
  [0xb6d8d5, 0x5984b1, 0x94cbb8],
];

function loadRoom() {
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey));
    if (Array.isArray(saved?.layout) && saved.layout.length >= defaults.length && saved.layout.length < spots.length &&
      new Set(saved.layout).size === saved.layout.length &&
      saved.layout.every(i => Number.isInteger(i) && spots[i]) &&
      Number.isInteger(saved.theme) && palettes[saved.theme]) return saved;
  } catch {
    // The garden and the room have independent saves.
  }
  return { layout: [...defaults], theme: 0 };
}

function roundWindow(parent, x, y, z, r) {
  oval(parent, wood, x, y, z, r, r, 0.095);
  oval(parent, glow, x, y, z + 0.045, r * 0.83, r * 0.83, 0.08);
  mesh(parent, box, honey, x, y, z + 0.13, r * 1.75, 0.065, 0.05);
  mesh(parent, box, honey, x, y, z + 0.13, 0.065, r * 1.75, 0.05);
}

function planter(parent, x, y, z, size) {
  const pot = group(parent, x, y, z);
  pot.scale.setScalar(size);
  mesh(pot, stem, 0xb96249, 0, 0.22, 0, 0.32, 0.44, 0.32).rotation.z = Math.PI;
  mesh(pot, cylinder, 0xf3a575, 0, 0.44, 0, 0.36, 0.12, 0.36);
  for (let i = -2; i <= 2; i++) {
    oval(pot, i % 2 ? 0x599868 : 0x8cb963, i * 0.15, 0.7, 0, 0.13, 0.4, 0.13).rotation.z = -i * 0.5;
    oval(pot, i % 2 ? 0xffcb76 : rose, i * 0.2, 1.1 - Math.abs(i) * 0.13, 0.08, 0.135, 0.14, 0.135);
  }
}

export function makeCottage(scene) {
  const house = group(scene, doorway.x, elevation(doorway.x), doorway.z);
  shadow(house, 0, -1, 3.5, 2.5);
  mesh(house, box, wood, 0, -0.28, -1.5, 4.38, 0.83, 3.06);
  // The wall and gable share an edge. Overlapping their flat faces causes depth flicker.
  const eaves = 2;
  mesh(house, box, ivory, 0, eaves / 2, -1.5, 4.2, eaves, 3);
  for (const side of [-1, 1]) {
    mesh(house, box, wood, side * 2, 1.11, 0, 0.17, 2.14, 0.17);
    roundWindow(house, side * 1.39, 1.2, 0, 0.47);
    mesh(house, box, honey, side * 1.39, 0.65, 0.09, 1.03, 0.1, 0.35);
    planter(house, side * 1.28, 0, 0.45, 0.72);
  }
  // Layered clay tiles fan out from the ridge.
  const gable = new THREE.Shape();
  gable.moveTo(-2.1, eaves);
  gable.lineTo(0, 3.45);
  gable.lineTo(2.1, eaves);
  const face = new THREE.ExtrudeGeometry(gable, { depth: 3, bevelEnabled: false });
  mesh(house, face, honey, 0, 0, -3, 1, 1, 1);
  for (const side of [-1, 1]) {
    const roof = group(house, 0, 3.53, -1.5);
    roof.rotation.z = -side * 0.58;
    mesh(roof, box, 0x904351, 1.44 * side, 0, 0, 2.96, 0.2, 3.84);
    for (let row = 0; row < 5; row++) {
      for (let j = -3; j <= 3; j++) {
        oval(roof, (j + row) % 2 ? 0xc35c61 : 0xd96c62, (0.32 + row * 0.57) * side,
          0.115, j * 0.54, 0.44, 0.14, 0.33);
      }
    }
  }
  mesh(house, box, wood, 1.35, 3.03, -2.2, 0.55, 1.32, 0.53);
  mesh(house, box, honey, 1.35, 3.68, -2.2, 0.7, 0.2, 0.7);
  roundWindow(house, 0, 2.52, 0, 0.36);
  for (const [r, color, z] of [[0.71, wood, 0.065], [0.59, pine, 0.14]]) {
    oval(house, color, 0, 1.25, z, r, r, 0.08);
    mesh(house, box, color, 0, 0.64, z, r * 2, 1.3, 0.15);
  }
  roundWindow(house, 0, 1.29, 0.21, 0.26);
  oval(house, glow, 0.4, 0.72, 0.26, 0.09, 0.09, 0.09);
  mesh(house, box, honey, 0, 0.06, 0.45, 1.62, 0.14, 0.65);
  const lamp = new THREE.PointLight(0xffbb72, 3, 3);
  lamp.position.set(0, 1, 0.95);
  house.add(lamp);
  return house;
}

export function roomWalkable(x, z) {
  return Math.abs(x) <= 2.15 && z >= -1.18 && z <= 2.75;
}

export function makeRoom() {
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xfff3de, 0xb69799, 2.05));
  const sun = new THREE.DirectionalLight(0xffebce, 1.75);
  sun.position.set(-3, 8, 5);
  scene.add(sun);
  const state = loadRoom();
  const paint = new THREE.MeshStandardMaterial();
  const rug = new THREE.MeshStandardMaterial();
  const trim = new THREE.MeshStandardMaterial();
  mesh(scene, box, wood, 0, -0.22, 0, 8.37, 0.37, 6.72);
  for (let i = -6; i <= 6; i++) {
    mesh(scene, box, i % 2 ? 0xd99b6d : 0xe5ae7a, 0, -0.04, i * 0.5, 8.08, 0.08, 0.49);
  }
  mesh(scene, box, paint, 0, 1.6, -3.25, 8.32, 3.2, 0.18);
  for (const y of [0.18, 3.17]) mesh(scene, box, wood, 0, y, -3.15, 8.4, 0.21, 0.24);
  for (const side of [-1, 1]) {
    mesh(scene, box, paint, 4.1 * side, 0.53, 0, 0.18, 1.06, 6.6);
    mesh(scene, box, wood, 4.1 * side, 1.08, 0, 0.23, 0.11, 6.6);
    mesh(scene, box, wood, 4.1 * side, 1.58, -3.15, 0.23, 3.3, 0.23);
    roundWindow(scene, side * 1.55, 1.96, -3.08, 0.73);
    for (const edge of [-1, 1]) {
      oval(scene, trim, side * 1.55 + edge * 0.72, 1.97, -2.96, 0.17, 0.94, 0.13);
    }
    mesh(scene, box, wood, side * 1.55, 2.91, -2.95, 1.99, 0.08, 0.08);
  }
  for (let i = -5; i <= 5; i++) {
    const y = 2.78 + 0.3 * Math.abs(Math.sin(i * 0.64));
    oval(scene, glow, i * 0.72, y, -2.85, 0.073, 0.098, 0.073);
  }
  for (const [i, color] of [trim, ivory, rug].entries()) {
    mesh(scene, cylinder, color, 0, 0.012 + i * 0.012, 0.25, 2.04 - i * 0.14, 0.018, 1.54 - i * 0.11);
  }
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    oval(scene, ivory, Math.cos(a) * 0.39, 0.05, 0.25 + Math.sin(a) * 0.39, 0.34, 0.018, 0.16).rotation.y = -a;
  }
  oval(scene, 0xffbc64, 0, 0.068, 0.25, 0.25, 0.018, 0.25);
  const lights = group(scene, 0, 0, -2.7);
  const shine = new THREE.MeshBasicMaterial({ color: 0xffef8c });
  for (let i = -5; i <= 5; i++) {
    const length = 0.3 + 0.25 * Math.cos(i * 1.2);
    mesh(lights, box, wood, i * 0.71, 3.1 - length/2, 0, 0.023, length, 0.023);
    const size = i % 2 ? 0.17 : 0.22;
    mesh(lights, starShape, shine, i * 0.71, 3.1 - length, 0, size, size, size).rotation.x = -0.44;
  }
  const exit = group(scene, 0, 0, 3.03);
  mesh(exit, box, pine, 0, 0.04, 0, 1.72, 0.08, 0.79);
  for (const side of [-1, 1]) {
    mesh(exit, box, ivory, side * 0.14, 0.09, 0, 0.41, 0.012, 0.09).rotation.y = side * 0.64;
  }
  const wardrobe = group(scene, -0.66, 0, -2.46);
  mesh(wardrobe, box, wood, 0, 1.02, 0, 1.23, 2, 0.78);
  oval(wardrobe, rose, 0, 2, 0, 0.62, 0.28, 0.4);
  for (const side of [-1, 1]) {
    mesh(wardrobe, box, rose, side * 0.3, 1.04, 0.41, 0.56, 1.83, 0.1);
    oval(wardrobe, glow, side * 0.11, 0.88, 0.49, 0.078, 0.078, 0.065);
    mesh(wardrobe, box, ivory, side * 0.265, 1.64, 0.48, 0.19, 0.23, 0.05).rotation.z = side * 0.62;
  }
  mesh(wardrobe, stem, ivory, 0, 1.41, 0.49, 0.33, 0.39, 0.04);
  mesh(wardrobe, box, ivory, 0, 1.64, 0.49, 0.4, 0.22, 0.05);
  mesh(wardrobe, box, honey, 0, 2, 0, 1.32, 0.1, 0.96);
  const items = defaults.map(() => group(scene, 0, 0, 0));
  const [bed, shelf, lamp, chair, plant] = items;
  for (const item of items) shadow(item, 0, 0, 0.98, 0.91);
  mesh(bed, box, wood, 0, 0.25, 0, 1.3, 0.39, 1.67);
  mesh(bed, box, honey, 0, 0.61, -0.76, 1.36, 1.11, 0.14);
  mesh(bed, box, ivory, 0, 0.5, 0, 1.25, 0.23, 1.58);
  oval(bed, 0xfff1dc, 0, 0.68, -0.5, 0.53, 0.16, 0.25);
  mesh(bed, box, trim, 0, 0.61, 0.28, 1.31, 0.22, 1.1);
  mesh(bed, box, ivory, 0, 0.73, -0.15, 1.32, 0.04, 0.16);
  mesh(shelf, box, wood, 0, 0.87, -0.21, 1.28, 1.74, 0.21);
  for (const side of [-1, 1]) mesh(shelf, box, honey, side * 0.61, 0.87, 0, 0.1, 1.74, 0.65);
  for (let i = 0; i < 4; i++) {
    mesh(shelf, box, honey, 0, 0.12 + i * 0.53, 0, 1.38, 0.1, 0.68);
    if (i === 3) break;
    for (let j = 0; j < 6; j++) {
      const height = 0.29 + ((i + j) % 3) * 0.055;
      mesh(shelf, box, [pine, rose, ivory, 0x8082b2][(i + j) % 4], j * 0.18 - 0.45,
        0.17 + i * 0.53 + height / 2, 0.11, 0.16, height, 0.38);
    }
  }
  mesh(lamp, cylinder, wood, 0, 0.09, 0, 0.39, 0.16, 0.39);
  mesh(lamp, stem, honey, 0, 0.74, 0, 0.07, 1.41, 0.07);
  mesh(lamp, stem, glow, 0, 1.52, 0, 0.53, 0.54, 0.53);
  const light = new THREE.PointLight(0xffb55d, 5, 3.8);
  light.position.y = 1.18;
  lamp.add(light);
  oval(chair, rug, 0, 0.42, 0, 0.62, 0.4, 0.59);
  oval(chair, rug, 0, 0.86, -0.37, 0.65, 0.64, 0.25);
  for (const side of [-1, 1]) oval(chair, rug, side * 0.51, 0.67, 0, 0.18, 0.29, 0.52);
  oval(chair, trim, 0, 0.96, -0.1, 0.33, 0.32, 0.11);
  planter(plant, 0, 0, 0, 1.16);
  const prizes = [group(scene, 0, 0, 0), group(scene, 0, 0, 0), group(scene, 0, 0, 0)];
  const [bunny, crystal, stool] = prizes;
  oval(bunny, ivory, 0, 0.4, 0, 0.37, 0.43, 0.33);
  oval(bunny, ivory, 0, 0.94, 0, 0.44, 0.39, 0.38);
  for (const side of [-1, 1]) {
    oval(bunny, ivory, side * 0.21, 1.46, 0, 0.14, 0.41, 0.12);
    oval(bunny, rose, side * 0.21, 1.46, 0.08, 0.078, 0.3, 0.055);
    oval(bunny, 0x39293a, side * 0.16, 0.97, 0.35, 0.04, 0.05, 0.03);
    oval(bunny, rose, side * 0.24, 0.22, 0.25, 0.17, 0.16, 0.18);
  }
  oval(bunny, rose, 0, 0.86, 0.38, 0.065, 0.045, 0.035);
  mesh(crystal, cylinder, wood, 0, 0.16, 0, 0.48, 0.32, 0.48);
  mesh(crystal, new THREE.OctahedronGeometry(1), new THREE.MeshBasicMaterial({ color: 0x95f7ff }), 0, 0.85, 0, 0.45, 0.69, 0.45);
  const blue = new THREE.PointLight(0x56eaff, 2, 2.5);
  blue.position.y = 0.85;
  crystal.add(blue);
  mesh(stool, stem, honey, 0, 0.33, 0, 0.31, 0.63, 0.31);
  oval(stool, 0xe55368, 0, 0.72, 0, 0.59, 0.29, 0.59);
  for (let i = 0; i < 6; i++) {
    oval(stool, ivory, Math.cos(i * Math.PI / 3) * 0.41, 0.92, Math.sin(i * Math.PI / 3) * 0.41, 0.065, 0.04, 0.065);
  }
  const daisies = group(scene, 0, 0, 0);
  const collectionPrizeCount = prizes.length;
  shadow(daisies, 0, 0, 0.96, 0.82);
  mesh(daisies, stem, 0xd9754f, 0, 0.26, 0, 0.41, 0.52, 0.41).rotation.z = Math.PI;
  mesh(daisies, cylinder, 0xffb57d, 0, 0.52, 0, 0.48, 0.14, 0.48);
  mesh(daisies, cylinder, wood, 0, 0.59, 0, 0.4, 0.02, 0.4);
  for (const side of [-1, 0, 1]) {
    const x = side * 0.34, y = side ? 1.04 : 1.4;
    mesh(daisies, cylinder, pine, x, (y + 0.58) / 2, 0, 0.026, y - 0.58, 0.026);
    oval(daisies, 0x8cb963, side * 0.21, 0.79, 0.09, 0.12, 0.24, 0.09).rotation.z = -side;
    const flower = group(daisies, x, y, 0.1);
    flower.rotation.x = -0.48;
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      oval(flower, 0xfffbee, Math.cos(angle) * 0.16, Math.sin(angle) * 0.16, 0, 0.12, 0.07, 0.055).rotation.z = angle;
    }
    oval(flower, 0xffbc34, 0, 0, 0.05, 0.12, 0.12, 0.09);
  }
  const cushion = group(scene, 0, 0, 0);
  oval(cushion, 0xe76a7f, 0, 0.16, 0, 0.54, 0.17, 0.43);
  oval(cushion, 0xff8fa3, 0, 0.23, 0, 0.49, 0.13, 0.38);
  for (const [x, z] of [[0, 0], [-0.2, 0.16], [0.2, 0.16], [-0.28, -0.08], [0.28, -0.08]]) {
    oval(cushion, ivory, x, 0.33, z, 0.027, 0.018, 0.04);
  }
  oval(cushion, pine, 0, 0.27, -0.32, 0.19, 0.065, 0.12);

  const peachTable = group(scene, 0, 0, 0);
  for (const [x, z] of [[-0.32, 0.18], [0.32, 0.18], [0, -0.27]]) {
    mesh(peachTable, cylinder, wood, x, 0.31, z, 0.06, 0.62, 0.06);
  }
  mesh(peachTable, cylinder, 0xf5ab79, 0, 0.65, 0, 0.53, 0.12, 0.45);
  oval(peachTable, 0xffcd9e, 0, 0.705, 0, 0.49, 0.022, 0.41);
  oval(peachTable, pine, 0.18, 0.743, -0.14, 0.12, 0.018, 0.055).rotation.y = 0.4;

  const basket = group(scene, 0, 0, 0);
  mesh(basket, cylinder, 0xbe8b53, 0, 0.18, 0, 0.43, 0.34, 0.35);
  mesh(basket, cylinder, honey, 0, 0.35, 0, 0.46, 0.08, 0.38);
  for (let i = 0; i <= 12; i++) {
    const a = i * Math.PI / 12;
    oval(basket, 0xca9254, 0.39 * Math.cos(a), 0.35 + 0.47 * Math.sin(a), 0, 0.063, 0.063, 0.06);
  }
  for (const side of [-1, 1]) {
    oval(basket, rose, side * 0.2, 0.44, 0.17, 0.14, 0.15, 0.12);
    oval(basket, ivory, side * 0.22, 0.51, -0.06, 0.18, 0.09, 0.15);
    oval(basket, 0xffbc34, side * 0.22, 0.58, -0.06, 0.065, 0.024, 0.065);
  }

  const sunflower = group(scene, 0, 0, 0);
  mesh(sunflower, cylinder, honey, 0, 0.08, 0, 0.4, 0.15, 0.33);
  mesh(sunflower, cylinder, pine, 0, 0.57, 0, 0.048, 1.02, 0.048);
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5;
    oval(sunflower, 0xfbc655, Math.cos(a) * 0.27, 1.09 + Math.sin(a) * 0.27, 0, 0.16, 0.078, 0.07).rotation.z = a;
  }
  oval(sunflower, glow, 0, 1.09, 0.06, 0.22, 0.22, 0.1);

  const vase = group(scene, 0, 0, 0);
  oval(vase, 0x7276ba, 0, 0.32, 0, 0.34, 0.33, 0.32);
  mesh(vase, cylinder, 0xa4abe1, 0, 0.59, 0, 0.18, 0.12, 0.17);
  for (const side of [-1, 1]) {
    mesh(vase, cylinder, pine, side * 0.07, 0.82, 0, 0.025, 0.47, 0.025).rotation.z = -side * 0.32;
  }
  for (const x of [-0.24, -0.11]) oval(vase, 0x5f61a6, x, 1.02, 0.07, 0.095, 0.1, 0.09);
  oval(vase, ivory, 0.14, 1.08, 0.02, 0.19, 0.075, 0.13);
  oval(vase, 0xffbc34, 0.14, 1.14, 0.02, 0.073, 0.025, 0.06);

  const moonflowerLantern = group(scene, 0, 0, 0);
  mesh(moonflowerLantern, cylinder, 0x795268, 0, 0.1, 0, 0.36, 0.19, 0.3);
  mesh(moonflowerLantern, cylinder, 0x9b739e, 0, 0.42, 0, 0.11, 0.51, 0.1);
  const moonGlow = new THREE.MeshStandardMaterial({ color: 0xf4d6ff, emissive: 0xce8cf4, emissiveIntensity: 0.65 });
  oval(moonflowerLantern, moonGlow, 0, 0.82, 0, 0.27, 0.26, 0.27);
  for (let i = 0; i < 6; i++) {
    const angle = i * Math.PI / 3;
    oval(moonflowerLantern, i % 2 ? 0xd6a6e8 : 0xe7c5f4, Math.cos(angle) * 0.21, 0.74, Math.sin(angle) * 0.21,
      0.26, 0.14, 0.15).rotation.y = -angle;
  }
  oval(moonflowerLantern, 0x817197, 0, 0.99, 0, 0.18, 0.11, 0.18);

  // Append new pieces so saved furniture keeps its slot.
  const craftedModels = [daisies, cushion, peachTable, basket, sunflower, vase, moonflowerLantern];
  for (const model of craftedModels.slice(1)) shadow(model, 0, 0, 0.96, 0.82);
  prizes.push(...craftedModels);
  const craftedSlot = id => collectionPrizeCount + recipes.findIndex(recipe => recipe.id === id);
  const craftedIndex = id => items.indexOf(prizes[craftedSlot(id)]);
  const canPlaceCraft = () => state.prizes.filter(i => i >= collectionPrizeCount).length <
    spots.length - defaults.length - collectionPrizeCount - 1;
  for (const prize of prizes) prize.visible = false;
  // Keep the earned order stable so older layouts retain their slot numbers.
  state.prizes = Array.isArray(state.prizes) ? [...new Set(state.prizes.filter(i => Number.isInteger(i) && prizes[i]))] : [];
  state.layout.length = Math.min(state.layout.length, defaults.length + state.prizes.length);
  function unlock(count) {
    const previous = state.prizes.length;
    for (const [i, prize] of prizes.entries()) {
      if (i < collectionPrizeCount && count(i) === 3 && !state.prizes.includes(i)) state.prizes.push(i);
      prize.visible = state.prizes.includes(i);
    }
    items.splice(defaults.length, items.length, ...state.prizes.map(i => prizes[i]));
    while (state.layout.length < items.length) {
      state.layout.push(spots.findIndex((_, index) => !state.layout.includes(index)));
    }
    refresh(null);
    return previous === state.prizes.length || save();
  }
  function placeFurniture(index, padIndex, recipeId) {
    if (!spots[padIndex] || state.layout.includes(padIndex)) return false;
    const layout = [...state.layout];
    const placedPrizes = [...state.prizes];
    const adding = index === items.length;
    if (adding) {
      const slot = craftedSlot(recipeId);
      if (slot < collectionPrizeCount || !canPlaceCraft() || craftedIndex(recipeId) >= 0) return false;
      placedPrizes.push(slot);
    }
    layout[index] = padIndex;
    if (!save({ ...state, layout, prizes: placedPrizes })) return false;
    state.layout = layout;
    state.prizes = placedPrizes;
    if (adding) {
      const model = prizes[craftedSlot(recipeId)];
      model.visible = true;
      items.push(model);
    }
    return true;
  }
  function storeCraft(id) {
    const index = craftedIndex(id);
    if (index < defaults.length) return false;
    const layout = state.layout.filter((_, i) => i !== index);
    const placedPrizes = state.prizes.filter(i => i !== craftedSlot(id));
    if (!save({ ...state, layout, prizes: placedPrizes })) return false;
    state.layout = layout;
    state.prizes = placedPrizes;
    items[index].visible = false;
    items.splice(index, 1);
    refresh(null);
    return true;
  }
  const pads = spots.map(([x, z]) => mesh(scene, cylinder, glow, x, 0.026, z, 0.46, 0.035, 0.46));
  function refresh(selected) {
    const palette = palettes[state.theme];
    [paint, rug, trim].forEach((material, i) => material.color.setHex(palette[i]));
    items.forEach((item, i) => {
      const [x, z] = spots[state.layout[i]];
      item.scale.x = z < -2 ? 0.94 : 1;
      item.position.set(x, selected === i ? 0.32 : 0, z);
    });
    pads.forEach((pad, i) => { pad.visible = selected !== null && !state.layout.includes(i); });
  }
  function save(data = state) {
    try {
      localStorage.setItem(saveKey, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }
  refresh(null);
  return { craftedIndex, canPlaceCraft, storeCraft, placeFurniture, scene, wardrobe, lights, items, pads, state, refresh, save, palettes, unlock };
}
