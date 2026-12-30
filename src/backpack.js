import { crops } from "./harvest.js";
import * as THREE from "three";
import { group, mesh, oval, shadow } from "./garden.js";
import { treasures, elevation } from "./island.js";

const sets = [
  { name: "Acorns", icon: "acorn", place: "Whispering Woods", prize: "Bunny plush", items: treasures },
  { name: "Crystals", icon: "crystal", place: "Moonbeam Creek", prize: "Crystal lamp", items: [
    { name: "Sky crystal", x: 7.65, z: -1.85, color: 0x79eaff },
    { name: "Lilac crystal", x: 12.26, z: 2.65, color: 0xe0a5ff },
    { name: "Mint crystal", x: 7.52, z: 5.35, color: 0x93ffbf },
  ] },
  { name: "Berries", icon: "berry", place: "Hearth Hill", prize: "Berry stool", items: [
    { name: "Sun berry", x: 14.9, z: 1.2, color: 0xffab58 },
    { name: "Blush berry", x: 17.25, z: 4.2, color: 0xff85a1 },
    { name: "Ruby berry", x: 19.5, z: 0.58, color: 0xff495a },
  ] },
];

export function makeBackpack(scene, acorns, saveNotice) {
  const found = new Set();
  const items = sets.flatMap(set => set.items);
  try {
    const saved = JSON.parse(localStorage.getItem("lantern-garden:collection") ||
      localStorage.getItem("lantern-garden:acorns") || "[]");
    for (const item of items) if (Array.isArray(saved) && saved.includes(item.name)) found.add(item.name);
  } catch {
    saveNotice.hidden = false;
  }
  const gem = new THREE.OctahedronGeometry(1);
  const objects = items.map(({ x, z, color, name }, index) => {
    const object = acorns[index] ?? group(scene, x, elevation(x), z);
    object.visible = !found.has(name);
    if (acorns[index]) return object;
    shadow(object, 0, 0, 0.46, 0.38);
    const bright = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.46 });
    if (index < 6) {
      mesh(object, gem, bright, 0, 0.47, 0, 0.3, 0.46, 0.3);
    } else {
      oval(object, bright, 0, 0.34, 0, 0.31, 0.3, 0.31);
      oval(object, 0x88db67, 0.13, 0.64, 0, 0.23, 0.085, 0.13).rotation.z = 0.38;
    }
    mesh(object, gem, new THREE.MeshBasicMaterial({ color: 0xfff5b4 }), -0.22, 0.83, 0, 0.055, 0.13, 0.055);
    return object;
  });
  const list = document.querySelector("#collection-goals");
  const progress = sets.map(set => {
    const row = document.createElement("div");
    list.append(row);
    return row;
  });
  function count(index) {
    return sets[index].items.filter(item => found.has(item.name)).length;
  }
  function refresh() {
    sets.forEach((set, index) => {
      const title = document.createElement("strong");
      title.textContent = set.name + " · " + count(index) + "/3";
      const detail = document.createElement("span");
      detail.textContent = count(index) === 3 ? set.prize + " in your cottage!" : set.place + " · Earn a " + set.prize.toLowerCase();
      progress[index].replaceChildren(title, detail);
    });
    showInventory();
  }

  function icon(set, item) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS(svg.namespaceURI, "use");
    use.setAttribute("href", "#" + set.icon);
    svg.setAttribute("aria-hidden", "true");
    svg.style.color = "#" + item.color.toString(16).padStart(6, "0");
    svg.append(use);
    return svg;
  }

  function showInventory() {
    const inventory = document.querySelector("#collection");
    const variants = document.querySelector("#variants");
    inventory.replaceChildren();
    variants.replaceChildren();
    document.querySelector("#pack-count").textContent = found.size
      ? "Found " + found.size + "/" + items.length : "Discoveries · 0/9";

    for (const set of sets) {
      const collected = set.items.filter(item => found.has(item.name));
      const slot = document.createElement("button");
      slot.classList.toggle("missing", collected.length === 0);
      const badge = document.createElement("span");
      badge.textContent = collected.length;
      slot.append(icon(set, collected[0] ?? set.items[0]), set.name, badge);
      slot.setAttribute("aria-pressed", "false");
      slot.onclick = () => {
        inventory.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
        slot.setAttribute("aria-pressed", "true");
        variants.replaceChildren();
        for (const item of set.items) {
          const tile = document.createElement("div");
          const owned = found.has(item.name);
          tile.classList.toggle("missing", !owned);
          const status = document.createElement("small");
          status.textContent = owned ? "✓ Found" : "To find";
          tile.append(icon(set, item), item.name, status);
          variants.append(tile);
        }
      };
      inventory.append(slot);
    }
    const firstFind = inventory.querySelector("button:not(.missing)");
    (firstFind ?? inventory.firstElementChild).click();
  }
  refresh();
  function collect(position) {
    const index = objects.findIndex(object => object.visible && position.distanceToSquared(object.position) < 0.85);
    if (index < 0) return;
    objects[index].visible = false;
    found.add(items[index].name);
    try {
      localStorage.setItem("lantern-garden:collection", JSON.stringify([...found]));
    } catch {
      saveNotice.hidden = false;
    }
    refresh();
    const set = sets.findIndex(entry => entry.items.includes(items[index]));
    return count(set) === 3 ? sets[set].prize + " unlocked!" : items[index].name + " · " + count(set) + "/3";
  }
  function showHarvest(harvest) {
    const row = document.querySelector("#harvest");
    row.replaceChildren();
    for (const crop of crops) {
      const tile = document.createElement("div");
      const badge = document.createElement("span");
      badge.textContent = harvest[crop.id];
      tile.classList.toggle("missing", !harvest[crop.id]);
      tile.append(icon({ icon: crop.id }, crop), crop.name, badge);
      row.append(tile);
    }
  }
  return { objects, found, count, collect, showHarvest };
}
