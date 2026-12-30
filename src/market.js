import { stock } from "./catalog.js";
import * as THREE from "three";
import { group, mesh, oval, box, shadow } from "./garden.js";
import { market } from "./island.js";
import { crops } from "./harvest.js";

function buildStall(scene) {
  const root = group(scene, market.x, 0.05, market.z);
  const cedar = 0x874533, honey = 0xd68a50, linen = 0xffedbc, red = 0xda5142;
  const gold = new THREE.MeshBasicMaterial({ color: 0xffcf64 });
  shadow(root, 0, 0.1, 2.3, 1.36);
  for (const side of [-1, 1]) {
    mesh(root, box, cedar, side * 1.34, 1.18, -0.35, 0.14, 2.36, 0.14);
    mesh(root, box, honey, side * 1.34, 1.98, 0, 0.11, 0.1, 1.5);
    oval(root, gold, side * 1.34, 1.68, 0.52, 0.14, 0.2, 0.14);
    oval(root, cedar, side * 1.34, 1.9, 0.52, 0.145, 0.05, 0.145);
  }
  for (let i = -4; i <= 4; i++) {
    const color = i % 2 ? linen : red;
    mesh(root, box, color, i * 0.37, 2.21, -0.26, 0.37, 0.12, 1.87).rotation.x = 0.22;
    oval(root, color, i * 0.37, 1.99, 0.65, 0.191, 0.16, 0.077);
    mesh(root, box, i % 2 ? honey : 0xc77843, i * 0.31, 0.344, 0.28, 0.3, 0.68, 0.68);
  }
  mesh(root, box, cedar, 0, 0.71, 0.28, 3, 0.12, 0.93);
  mesh(root, box, honey, 0, 0.79, 0.28, 3.05, 0.06, 0.95);
  for (const side of [-1, 1]) {
    mesh(root, box, cedar, side * 0.94, 0.875, 0.29, 0.86, 0.13, 0.61);
    for (let i = 0; i < 5; i++) {
      const x = side * 0.94 + (i % 3 - 1) * 0.245 + (i > 2 ? 0.12 : 0);
      const z = i > 2 ? 0.13 : 0.41;
      oval(root, side < 0 ? 0xff955e : 0xe93854, x, 1.01, z, 0.142, 0.155, 0.146);
      oval(root, 0x599454, x, 1.16, z, 0.088, 0.032, 0.046).rotation.z = 0.6;
    }
  }
  // A bright coin above the awning marks the stall after sunset.
  oval(root, cedar, 0, 2.38, 0.36, 0.388, 0.388, 0.105);
  oval(root, gold, 0, 2.39, 0.41, 0.337, 0.337, 0.134);
  mesh(root, box, 0xe48223, 0, 2.4, 0.552, 0.238, 0.238, 0.03).rotation.z = Math.PI / 4;

  const maple = group(root, -0.3, 0, 1.06);
  const fur = 0xc6612d, face = 0xffce91, ink = 0x442637;
  shadow(maple, 0, 0, 0.87, 0.6);
  const tail = group(maple, 0.25, 0.21, -0.1);
  oval(tail, fur, 0.39, 0.37, 0, 0.32, 0.53, 0.27).rotation.z = -0.65;
  oval(tail, fur, 0.59, 0.77, 0, 0.39, 0.39, 0.28);
  oval(tail, face, 0.49, 0.84, 0.14, 0.248, 0.24, 0.176);
  oval(tail, fur, 0.47, 0.76, 0.23, 0.15, 0.146, 0.103);
  oval(maple, 0x398d7d, 0, 0.405, 0, 0.341, 0.352, 0.293);
  const head = group(maple, 0, 0.93, 0.07);
  oval(head, fur, 0, 0, 0, 0.465, 0.415, 0.39);
  for (const side of [-1, 1]) {
    oval(maple, fur, side * 0.176, 0.109, 0.06, 0.155, 0.114, 0.19);
    oval(maple, fur, side * 0.296, 0.437, 0.124, 0.112, 0.154, 0.11);
    oval(head, fur, side * 0.318, 0.311, -0.02, 0.144, 0.19, 0.124).rotation.z = -side * 0.37;
    oval(head, 0xffac88, side * 0.325, 0.33, 0.06, 0.082, 0.108, 0.064);
    oval(head, face, side * 0.129, -0.111, 0.28, 0.225, 0.18, 0.129);
    oval(head, ink, side * 0.183, 0.045, 0.36, 0.057, 0.074, 0.046);
    oval(head, linen, side * 0.183 - 0.013, 0.071, 0.398, 0.018, 0.019, 0.011);
    oval(head, 0xee8b70, side * 0.266, -0.069, 0.37, 0.063, 0.035, 0.017);
  }
  oval(head, ink, 0, -0.052, 0.417, 0.064, 0.044, 0.036);
  oval(maple, gold, 0, 0.457, 0.295, 0.066, 0.066, 0.026);
  const light = new THREE.PointLight(0xffb04a, 2.4, 4);
  light.position.set(0, 2, 1.6);
  root.add(light);
  function animate(time) {
    tail.rotation.z = Math.sin(time * 2.3) * 0.085;
    head.rotation.x = -0.38 + Math.sin(time * 2) * 0.05;
    head.rotation.y = Math.sin(time * 1.3) * 0.16;
  }
  return { root, animate };
}

export function makeMarket(scene, patch, play, tryOn) {
  const stall = buildStall(scene);
  const dialog = document.querySelector("#market");
  const coins = dialog.querySelector(".balance");
  const message = dialog.querySelector("p");
  const offers = dialog.querySelector(".offers");
  const close = dialog.querySelector(".market-close");

  const tabs = dialog.querySelector(".trade-tabs");
  const [sellTab, buyTab, gardenTab] = tabs.children;
  sellTab.onclick = () => list();
  buyTab.onclick = () => shop();

  gardenTab.onclick = () => shop(true);

  function startList(selected) {
    coins.textContent = patch.coins;
    tabs.hidden = false;
    for (const tab of tabs.children) tab.setAttribute("aria-pressed", tab === selected);
    offers.replaceChildren();
    close.textContent = "Leave market";
    close.onclick = () => dialog.close();
  }

  function shop(garden = false, note) {
    const tab = garden ? gardenTab : buyTab;
    startList(tab);
    message.textContent = note || (garden ? "Buy once, plant forever!" : "Pick something to see the details.");
    for (const item of stock) {
      if (Boolean(item.garden) !== garden) continue;
      const row = document.createElement("button");
      row.innerHTML = '<svg aria-hidden="true"><use href="#shop-' + item.id + '"/></svg><span>' +
        item.name + '</span><strong>' + (patch.owns(item.id) ? "Owned" : item.price + " coins") + '</strong>';
      row.onclick = () => details(item);
      offers.append(row);
    }
    tab.focus();
  }

  function details(item, purchased = false) {
    tabs.hidden = true;
    coins.textContent = patch.coins;
    const owned = patch.owns(item.id);
    const short = item.price - patch.coins;
    const info = item.info ?? (item.field
      ? (owned ? "Find it in your wardrobe." : "Adds it to your wardrobe.")
      : (owned ? "Toggle the lights in Settings inside your cottage." : "Lights up your cottage."));
    message.textContent = item.name + " · " + (owned ? (purchased ? "It’s yours! " : "Owned. ") :
      short > 0 ? "You need " + short + " more " + (short === 1 ? "coin. " : "coins. ") :
      "You’ll have " + (patch.coins - item.price) + (patch.coins - item.price === 1 ? " coin left. " : " coins left. ")) + info;
    offers.innerHTML = '<svg class="product" aria-hidden="true"><use href="#shop-' + item.id + '"/></svg>';
    const button = document.createElement("button");
    if (owned && item.field) {
      button.textContent = "Try on";
      button.onclick = () => {
        dialog.close();
        tryOn(item);
      };
      offers.append(button);
    } else if (!owned && short <= 0) {
      button.textContent = "Buy for " + item.price + " Glow Coins";
      button.onclick = () => {
        if (!patch.buy(item.id)) {
          shop(item.garden, "I couldn’t save your purchase. You kept your coins.");
          return;
        }
        play("pickup");
        details(item, true);
      };
      offers.append(button);
    }
    close.textContent = owned || short > 0 ? "Back to shop" : "Cancel";
    close.onclick = () => shop(item.garden);
    (offers.querySelector("button") ?? close).focus();
  }

  function list(note) {
    startList(sellTab);
    message.textContent = note || (crops.some(c => patch.harvest[c.id])
      ? "Fresh from Bloom Isle? What would you like to sell?"
      : "Bring me a harvest from Bloom Isle! I’ll pay you in Glow Coins.");
    for (const crop of crops) {
      const count = patch.harvest[crop.id];
      const row = document.createElement("button");
      row.disabled = !count;
      row.setAttribute("aria-label", crop.name + ", " + count + " in backpack, " + crop.price + " Glow Coins each");
      row.innerHTML = '<svg aria-hidden="true"><use href="#' + crop.id + '"/></svg><span>' +
        crop.name + ' × ' + count + '</span><strong>' + crop.price + ' each</strong>';
      row.onclick = () => confirmSale(crop, count);
      offers.append(row);
    }
    if (dialog.open) (offers.querySelector("button:enabled") ?? close).focus();
  }

  function confirmSale(crop, count) {
    tabs.hidden = true;
    message.textContent = "How many would you like to sell? You have " + count + ".";
    offers.replaceChildren();
    for (const quantity of count === 1 ? [1] : [1, count]) {
      const sale = document.createElement("button");
      sale.textContent = "Sell " + (quantity === 1 ? "1 " + crop.name.toLowerCase() : "all " + count)
        + " for " + crop.price * quantity + " Glow Coins";
      sale.onclick = () => {
        if (!patch.sell(crop.id, quantity)) {
          list("I couldn’t save this sale. Your harvest is still yours.");
          return;
        }
        play("pickup");
        list("Thank you! You earned " + crop.price * quantity + " Glow Coins.");
      };
      offers.append(sale);
    }
    close.textContent = "Cancel";
    close.onclick = () => list();
    offers.firstElementChild.focus();
  }

  function open() {
    list();
    dialog.showModal();
  }
  return { ...stall, dialog, open };
}
