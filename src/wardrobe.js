import { wardrobeIcon } from "./wardrobe-icons.js";
import { neighbors } from "./visits.js";
import { stock } from "./catalog.js";
import * as THREE from "three";
import { makePlayer } from "./gardener.js";

const key = "lantern-garden:appearance-v1";
const pages = {
  Look: ["skin", "style", "hair"],
  Clothes: ["dress", "shirt", "pants", "shoes"],
  Extras: ["hat", "accessory"],
};
const fields = {
  skin: ["Skin tone", { Peach: 0xf6cd9e, Ivory: 0xffdfc7, Honey: 0xda955e, Amber: 0xad6748, Umber: 0x774237, Cocoa: 0x502e28 }],
  style: ["Hairstyle", ["Short", "Bob", "Buns", "Curls"]],
  hair: ["Hair color", { Auburn: 0xa76856, Ink: 0x302735, Chestnut: 0x603927, Gold: 0xf3bb50, Rose: 0xdc7599, Plum: 0x775ca1 }],
  dress: ["Dress", { Separates: null, Poppy: 0xdb4d62, Lilac: 0x9571c5, Sky: 0x509fcc }],
  shirt: ["Shirt", { Sage: 0x63928a, Lemon: 0xffcb44, Petal: 0xff93aa, Snow: 0xfff4dc }],
  pants: ["Pants", { Sage: 0x63928a, Denim: 0x486693, Bark: 0x79443b, Berry: 0x883d66 }],
  shoes: ["Shoes", { Chestnut: 0x785750, Cherry: 0xc93543, Cream: 0xffeabc, Moss: 0x508257 }],
  hat: ["Headwear", ["Sprout", "Sunhat", "Bow", "None"]],
  accessory: ["Accessory", ["None", "Glasses", "Scarf"]],
};

function choices(field, owns) {
  const values = fields[field][1];
  const options = Array.isArray(values) ? values.map(value => [value, value]) : Object.entries(values);
  for (const item of [...stock, ...neighbors.map(n => n.gift)]) {
    if (item.field === field && owns(item.id)) options.push([item.label, item.value ?? item.label]);
  }
  return options;
}

function savedGifts(look, previous, owns) {
  return neighbors.map(n => n.gift)
    .filter(gift => owns(gift.id) && (
      (Array.isArray(previous) && previous.includes(gift.id)) ||
      look[gift.field] === (gift.value ?? gift.label)
    ))
    .map(gift => gift.id);
}

function loadAppearance(owns) {
  let data;
  try { data = JSON.parse(localStorage.getItem(key)); } catch { /* Use the original look. */ }
  const look = { name: typeof data?.name === "string" ? data.name.trim().slice(0, 14) : "" };
  for (const field of Object.keys(fields)) {
    const options = choices(field, owns);
    look[field] = (options.find(([, value]) => value === data?.[field]) ?? options[0])[1];
  }
  // Older saves only record the currently worn gift.
  look.savedGifts = savedGifts(look, data?.savedGifts, owns);
  return look;
}

export function makeWardrobe(player, owns) {
  const dialog = document.querySelector("#wardrobe");
  const name = dialog.querySelector("input");
  const tabs = dialog.querySelector("nav");
  const panel = dialog.querySelector(".choices");
  const error = dialog.querySelector("[role=status]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let saved = loadAppearance(owns);
  player.dress(saved);
  let draft, angle, renderer, portrait;
  const studio = new THREE.Scene();
  const preview = makePlayer(studio);
  const light = new THREE.DirectionalLight(0xfff2e2, 2);
  light.position.set(-3, 5, 4);
  studio.add(new THREE.HemisphereLight(0xfff6ed, 0xffdfdb, 1.85), light);
  const camera = new THREE.OrthographicCamera(-0.82, 0.82, 0.82, -0.82, 0.1, 10);
  camera.position.set(0, 1.36, 4);
  camera.lookAt(0, 0.69, 0);

  function render() {
    if (!renderer) {
      renderer = new THREE.WebGLRenderer({ canvas: dialog.querySelector("canvas"), alpha: true, antialias: true });
      renderer.setSize(420, 420, false);
    }
    renderer.render(studio, camera);
  }

  function mapProfile() {
    if (!portrait) {
      preview.dress(saved);
      preview.pose(0, 0);
      preview.model.rotation.y = 0;
      camera.zoom = 1.24;
      camera.position.y += 0.1;
      camera.updateProjectionMatrix();
      render();
      portrait = renderer.domElement.toDataURL();
      camera.zoom = 1;
      camera.position.y -= 0.1;
      camera.updateProjectionMatrix();
    }
    return { name: saved.name || "You", portrait };
  }

  function hex(value) {
    return "#" + value.toString(16).padStart(6, "0");
  }

  function refresh() {
    preview.dress(draft);
    dialog.style.setProperty("--hair", hex(draft.hair));
    dialog.style.setProperty("--skin", hex(draft.skin));
    for (const row of panel.children) {
      const field = row.dataset.field;
      const active = !(draft.dress && ["shirt", "pants"].includes(field));
      const selected = active && choices(field, owns).find(([, value]) => value === draft[field]);
      row.querySelector("legend span").textContent = selected ? selected[0] : "";
      for (const button of row.querySelectorAll("button")) {
        button.setAttribute("aria-pressed", Boolean(selected && button.dataset.label === selected[0]));
      }
    }
  }

  function show(page) {
    for (const tab of tabs.children) tab.setAttribute("aria-pressed", tab.textContent === page);
    panel.replaceChildren();
    for (const field of pages[page]) {
      const row = document.createElement("fieldset");
      const title = document.createElement("legend");
      row.dataset.field = field;
      title.textContent = fields[field][0];
      const selection = document.createElement("span");
      selection.setAttribute("aria-hidden", "true");
      title.append(selection);
      row.append(title);
      const options = choices(field, owns);
      if (field === "hat") {
        // Show the remove option first while preserving Sprout as the default hat.
        const none = options.findIndex(([label]) => label === "None");
        options.unshift(...options.splice(none, 1));
      }
      row.style.setProperty("--columns", options.length);
      for (const [label, value] of options) {
        const button = document.createElement("button");
        button.dataset.field = field;
        button.dataset.label = label;
        button.setAttribute("aria-label", label);
        button.title = label;
        const icon = wardrobeIcon(field, label, value);
        button.append(icon ?? label);
        button.onclick = () => {
          draft[field] = value;
          if (field === "shirt" || field === "pants") draft.dress = null;
          refresh();
        };
        row.append(button);
      }
      panel.append(row);
    }
    panel.scrollTop = 0;
    refresh();
  }

  for (const page of Object.keys(pages)) {
    const button = document.createElement("button");
    button.textContent = page;
    button.onclick = () => show(page);
    tabs.append(button);
  }
  dialog.querySelector("#turn").onclick = () => { angle += Math.PI / 2; };
  dialog.querySelector("#discard").onclick = () => dialog.close();
  dialog.querySelector("#wear").onclick = () => {
    draft.name = name.value.trim();
    draft.savedGifts = savedGifts(draft, saved.savedGifts, owns);
    try {
      localStorage.setItem(key, JSON.stringify(draft));
    } catch {
      error.textContent = "Couldn’t save. Check browser storage and try again.";
      return;
    }
    saved = draft;
    portrait = null;
    player.dress(saved);
    dialog.close();
  };

  function open(item) {
    draft = { ...saved };
    if (item) draft[item.field] = item.value ?? item.label;
    name.value = saved.name;
    error.textContent = "";
    angle = 0;
    show(item ? (item.field === "dress" ? "Clothes" : "Extras") : "Look");
    dialog.showModal();
  }

  function animate(time) {
    const t = reduced.matches ? 0 : time;
    preview.pose(Math.sin(t * 5) * 0.78, t);
    preview.model.rotation.y = angle + Math.sin(t * 1.6) * 0.17;
    render();
  }
  return { dialog, open, animate, mapProfile, hasSavedGift: id => saved.savedGifts.includes(id) };
}
