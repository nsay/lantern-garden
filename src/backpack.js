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
  function count(index) {
    return sets[index].items.filter(item => found.has(item.name)).length;
  }
  function collectionProgress() {
    return sets.map(({ name, place, prize, items }, index) => ({
      name, place, prize, found: count(index), total: items.length,
    }));
  }

  function icon(symbol, item) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS(svg.namespaceURI, "use");
    use.setAttribute("href", "#" + symbol);
    svg.setAttribute("aria-hidden", "true");
    svg.style.color = "#" + item.color.toString(16).padStart(6, "0");
    svg.append(use);
    return svg;
  }

  function itemTile(item, symbol) {
    const tile = document.createElement("li");
    const name = document.createElement("span");
    name.className = "item-name";
    name.textContent = item.name;
    tile.append(icon(symbol, item), name);
    return tile;
  }

  const collection = document.querySelector("#collection");
  const discoveries = sets.flatMap(set => set.items.map(item => {
    const tile = itemTile(item, set.icon);
    const status = document.createElement("span");
    status.className = "item-status";
    status.textContent = " (not yet found)";
    tile.append(status);
    collection.append(tile);
    return { item, tile, status };
  }));
  function showDiscoveries() {
    for (const { item, tile, status } of discoveries) {
      const missing = !found.has(item.name);
      tile.classList.toggle("missing", missing);
      status.hidden = !missing;
    }
  }

  const harvestList = document.querySelector("#harvest");
  const harvestTiles = crops.map(crop => {
    const tile = itemTile(crop, crop.id);
    const badge = document.createElement("span");
    badge.className = "item-count";
    tile.append(badge);
    harvestList.append(tile);
    return { crop, tile, badge };
  });

  const tabs = document.querySelectorAll("#pack .menu-tabs button");
  function selectTab(active) {
    for (const tab of tabs) {
      document.getElementById(tab.getAttribute("aria-controls")).inert = tab !== active;
      tab.setAttribute("aria-pressed", String(tab === active));
    }
  }
  for (const tab of tabs) tab.onclick = () => selectTab(tab);

  showDiscoveries();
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
    showDiscoveries();
    const set = sets.findIndex(entry => entry.items.includes(items[index]));
    return count(set) === 3 ? sets[set].prize + " unlocked!" : items[index].name + " · " + count(set) + "/3";
  }
  function updateHarvest(harvest) {
    for (const { crop, tile, badge } of harvestTiles) {
      const quantity = harvest[crop.id];
      badge.textContent = quantity;
      tile.classList.toggle("missing", quantity === 0);
    }
  }
  const dropTile = itemTile({ name: "Mistdrop", color: 0xd9adff }, "mistdrop");
  const butterflyTile = itemTile({ name: "Goldenwing", color: 0xffbc69 }, "goldenwing");
  function showInventory(harvest, coins, hasDrop, hasButterfly) {
    if (hasDrop && !dropTile.isConnected) collection.insertBefore(dropTile, butterflyTile.isConnected ? butterflyTile : null);
    if (hasButterfly && !butterflyTile.isConnected) collection.append(butterflyTile);
    updateHarvest(harvest);
    document.querySelector("#pack-coins").textContent = coins;
    selectTab(tabs[0]);
  }

  return { objects, found, count, collect, showInventory, collectionProgress };
}
