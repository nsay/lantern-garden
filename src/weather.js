import * as THREE from "three";

export function dailyWeather(date) {
  // Mix the local calendar day into a repeatable roll, with roughly one rainy day in three.
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  const seed = Math.imul(day, 0x45d9f3b);
  const roll = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b) >>> 0;
  return roll < 0x100000000 / 3 ? "rain" : "clear";
}

export function makeRain(scene, pond) {
  // A single batch of streaks wraps around the camera target in world coordinates.
  const drops = Array.from({ length: 360 }, () => ({
    x: Math.random() * 20, z: Math.random() * 22, phase: Math.random(), speed: 0.9 + Math.random() * 0.4,
  }));
  const geometry = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array(drops.length * 6), 3);
  geometry.setAttribute("position", positions.setUsage(THREE.DynamicDrawUsage));
  const streaks = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({
    color: 0xc5eaff, transparent: true, opacity: 0.42, depthWrite: false,
  }));
  streaks.frustumCulled = false;
  const root = new THREE.Group();
  scene.add(root);
  root.add(streaks);
  const ring = new THREE.RingGeometry(0.9, 1, 24);
  const rings = Array.from({ length: 9 }, (_, i) => {
    const mesh = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({
      color: 0xd2f6ff, transparent: true, depthWrite: false,
    }));
    mesh.rotation.x = -Math.PI / 2;
    const radius = Math.sqrt((i + 1) / 10) * 0.86;
    mesh.position.set(pond.x + pond.width * radius * Math.cos(i * 2.4), 0.055,
      pond.z + pond.depth * radius * Math.sin(i * 2.4));
    root.add(mesh);
    return mesh;
  });

  return function animate(raining, time, target) {
    root.visible = raining;
    if (!raining) return;
    drops.forEach((drop, i) => {
      const y = 6 * (1 - (drop.phase + time * drop.speed) % 1);
      const x = drop.x + 20 * Math.round((target.x - drop.x) / 20) + y * 0.15;
      const z = drop.z + 22 * Math.round((target.z - drop.z) / 22);
      positions.setXYZ(i * 2, x, y, z);
      positions.setXYZ(i * 2 + 1, x + 0.035, y + 0.23, z);
    });
    positions.needsUpdate = true;
    rings.forEach((mesh, i) => {
      const age = (time * 1.15 + i / rings.length) % 1;
      mesh.scale.setScalar(0.035 + age * 0.19);
      mesh.material.opacity = 0.65 * (1 - age);
    });
  };
}
