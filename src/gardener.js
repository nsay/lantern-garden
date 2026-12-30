import * as THREE from "three";
import { group, mesh, oval, stem, shadow } from "./garden.js";

const star = new THREE.Shape();
for (let i = 0; i < 10; i++) {
  const a = i * Math.PI / 5;
  const r = i % 2 ? 0.47 : 1;
  star[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r);
}
export const starShape = new THREE.ShapeGeometry(star);
const smile = new THREE.TorusGeometry(0.042, 0.009, 6, 16, 1.95);
const rim = new THREE.TorusGeometry(0.081, 0.011, 6, 24);
const skirt = new THREE.CylinderGeometry(0.68, 1, 1, 24);

export function makePlayer(world) {
  const root = group(world, 0, 0, 0);
  const model = group(root, 0, 0, 0);
  shadow(root, 0, 0, 0.68, 0.49);
  const outfit = group(model, 0, 0, 0);
  const eyes = [], arms = [], boots = [];
  const sides = [-1, 1];
  // All interchangeable pieces use shared geometry and cached palette materials.
  function dress({ skin, style, hair, dress, shirt, pants, shoes, hat, accessory }) {
    outfit.clear();
    eyes.length = arms.length = boots.length = 0;
    const fabric = dress || shirt;
    oval(outfit, fabric, 0, 0.43, 0, 0.3, 0.29, 0.235);
    if (dress) {
      mesh(outfit, skirt, dress, 0, 0.355, 0, 0.36, 0.23, 0.285);
      mesh(outfit, skirt, 0xffe5b3, 0, 0.25, 0, 0.358, 0.032, 0.284);
      oval(outfit, 0xffdf85, 0, 0.447, 0.232, 0.036, 0.036, 0.018);
    }
    if (dress === 0x464094) {
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5;
        const motif = mesh(outfit, starShape, 0xffda67, Math.sin(a)*0.325, 0.332,
          Math.cos(a)*0.265, 0.049, 0.049, 0.049);
        motif.rotation.order = "YXZ";
        motif.rotation.y = a;
        motif.rotation.x = -0.35;
      }
    }
    oval(outfit, 0x557967, 0, 0.45, -0.206, 0.2, 0.205, 0.125);
    oval(outfit, skin, 0, 0.79, 0.027, 0.327, 0.303, 0.30);
    mesh(outfit, smile, 0x733838, 0, 0.728, 0.317, 1, 1, 1).rotation.z = -2.54;
    for (const side of sides) {
      const foot = group(outfit, side * 0.157, 0, 0);
      boots.push(foot);
      if (!dress) oval(foot, pants, 0, 0.264, 0, 0.134, 0.15, 0.15);
      oval(foot, shoes, 0, 0.123, 0.045, 0.144, 0.127, 0.207);
      const arm = group(outfit, side * 0.259, 0.55, 0);
      arms.push(arm);
      arm.rotation.z = side * 0.38;
      oval(arm, fabric, 0, -0.048, 0, 0.098, 0.104, 0.103);
      oval(arm, skin, 0, -0.158, 0, 0.077, 0.092, 0.084);
      const eye = group(outfit, side * 0.111, 0.79, 0.305);
      eyes.push(eye);
      oval(eye, 0x35252f, 0, 0, 0, 0.038, 0.053, 0.023);
      oval(eye, 0xfff6dc, -0.009, 0.018, 0.021, 0.012, 0.013, 0.005);
      oval(outfit, 0xe99080, side * 0.174, 0.721, 0.268, 0.053, 0.029, 0.015);
      if (accessory === "Glasses") {
        mesh(outfit, rim, 0x613952, side * 0.111, 0.79, 0.337, 1.09, 1, 1);
        oval(outfit, 0x613952, side * 0.265, 0.81, 0.195, 0.012, 0.013, 0.162).rotation.y = -side * 0.45;
      }
      if (style === "Buns") oval(outfit, hair, side * 0.32, 1.012, -0.11, 0.175, 0.18, 0.18);
      if (style === "Bob") oval(outfit, hair, side * 0.293, 0.839, -0.028, 0.098, 0.231, 0.22);
      if (hat === "Bow") {
        oval(outfit, 0xe54b70, 0.19 + side * 0.105, 1.105, 0.229, 0.12, 0.087, 0.055).rotation.z = side * 0.35;
      }
    }
    if (accessory === "Glasses") oval(outfit, 0x613952, 0, 0.8, 0.338, 0.036, 0.013, 0.012);
    if (accessory === "Daisy") {
      const pin = group(outfit, -0.23, 0.99, 0.29);
      for (let i = 0; i < 8; i++) {
        const a = Math.PI * i / 4;
        oval(pin, 0xfffae7, Math.cos(a)*0.075, Math.sin(a)*0.075, 0, 0.06, 0.034, 0.024).rotation.z = a;
      }
      oval(pin, 0xffad22, 0, 0, 0.025, 0.055, 0.055, 0.03);
    }
    if (accessory === "Scarf") {
      oval(outfit, 0xcf4259, 0, 0.563, 0, 0.298, 0.071, 0.254);
      oval(outfit, 0xee5860, -0.14, 0.488, 0.208, 0.06, 0.126, 0.04).rotation.z = -0.35;
    }
    oval(outfit, hair, 0, 0.981, -0.022, 0.38, 0.18, 0.36);
    oval(outfit, hair, 0, 0.883, -0.137, 0.338, style === "Bob" ? 0.31 : 0.236, 0.237);
    if (style === "Curls") {
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        oval(outfit, hair, Math.cos(a) * 0.297, 0.968, Math.sin(a) * 0.26, 0.105, 0.103, 0.107);
      }
    }
    if (hat === "Bunny ears") {
      for (const side of [-1, 1]) {
        const ear = group(outfit, side*0.163, 1.235, 0);
        ear.rotation.z = -side*0.3;
        oval(ear, 0xffdda6, 0, 0, 0, 0.097, 0.23, 0.09);
        oval(ear, 0xff9185, 0, 0, 0.055, 0.055, 0.176, 0.045);
      }
    } else if (hat === "Blue plume") {
      oval(outfit, 0x284683, 0, 1.054, 0, 0.408, 0.111, 0.38);
      oval(outfit, 0x549fed, 0, 1.14, 0, 0.385, 0.146, 0.361);
      oval(outfit, 0x9df5f9, 0.32, 1.225, 0.2, 0.073, 0.21, 0.053).rotation.z = -0.59;
      oval(outfit, 0xffc135, 0.222, 1.105, 0.291, 0.065, 0.065, 0.055);
    } else if (hat === "Cap") {
      oval(outfit, 0xffdfae, 0, 1.045, 0, 0.44, 0.09, 0.415);
      oval(outfit, 0xd93842, 0, 1.135, 0, 0.45, 0.235, 0.428);
      for (let i = 0; i < 7; i++) {
        const a = i * Math.PI * 2 / 7;
        oval(outfit, 0xfff0c9, Math.sin(a)*0.365, 1.254, Math.cos(a)*0.35, 0.064, 0.053, 0.062);
      }
      oval(outfit, 0xfff0c9, 0, 1.363, 0, 0.08, 0.021, 0.08);
    } else if (hat === "Sunhat") {
      oval(outfit, 0xffcd70, 0, 1.031, 0, 0.506, 0.055, 0.483);
      oval(outfit, 0xffcf77, 0, 1.09, 0, 0.355, 0.2, 0.345);
      oval(outfit, 0xe67c60, 0, 1.098, 0, 0.361, 0.054, 0.35);
    } else {
      oval(outfit, hat === "Sprout" ? 0xd59066 : hair, 0, 1.07, -0.045, 0.32, 0.23, 0.29);
      if (hat === "Sprout") oval(outfit, 0x96a97e, 0.07, 1.31, -0.037, 0.16, 0.052, 0.065).rotation.z = 0.51;
      if (hat === "Bow") oval(outfit, 0xffa68e, 0.19, 1.105, 0.263, 0.058, 0.06, 0.05);
    }
  }

  const can = group(model, 0.11, 0.51, 0.33);
  oval(can, 0x78b4b5, 0, 0, 0, 0.18, 0.145, 0.15);
  mesh(can, new THREE.TorusGeometry(0.092, 0.022, 6, 14), 0x527d83, 0, 0.044, -0.15, 1, 1, 1).rotation.y = Math.PI / 2;
  mesh(can, stem, 0x78b4b5, 0, 0.045, 0.20, 0.044, 0.22, 0.044).rotation.x = Math.PI * 0.39;
  oval(can, 0xd1c6a2, 0, 0.087, 0.302, 0.075, 0.052, 0.041);
  can.visible = false;

  function pose(gait, time, watering = false) {
    model.position.y = Math.abs(gait) * 0.048;
    model.rotation.z = gait * 0.045;
    for (const [i, side] of sides.entries()) {
      const step = side * gait;
      boots[i].position.z = step * 0.092;
      boots[i].position.y = Math.max(0, step) * 0.042;
      arms[i].rotation.x = watering ? -1.15 : step * 0.57;
      eyes[i].scale.y = time % 4 > 3.84 ? 0.15 : 1;
    }
  }
  return { root, model, can, dress, pose };
}
