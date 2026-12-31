import { box, group, mesh, oval, shadow } from "./garden.js";
import { wick, trailOpen } from "./trail.js";
import { recipes, ingredientNames, moonflowerLantern } from "./recipes.js";
import { elevation, workbench } from "./island.js";

export function makeWorkbench(scene, patch, play, isPlaced) {
  const { x, z, width, depth } = workbench;
  const root = group(scene, x, elevation(x), z);
  const wood = 0x986349;
  const teal = 0x3d8275;
  shadow(root, 0, 0, width * 0.67, depth * 0.8);
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      mesh(root, box, wood, side * 0.58, 0.39, end * 0.25, 0.14, 0.78, 0.14);
    }
  }
  mesh(root, box, wood, 0, 0.25, 0, 1.36, 0.09, 0.59);
  mesh(root, box, teal, 0, 0.72, 0, 1.43, 0.18, 0.62);
  mesh(root, box, 0xf2b877, 0, 0.85, 0, width, 0.12, depth);
  mesh(root, box, wood, -0.42, 0.94, -0.14, 0.39, 0.08, 0.26);
  mesh(root, box, 0xffe4ac, -0.42, 0.988, -0.14, 0.34, 0.02, 0.23);
  const hammer = group(root, 0.32, 0.96, 0.04);
  hammer.rotation.y = 0.33;
  mesh(hammer, box, wood, 0, 0, 0, 0.08, 0.09, 0.36);
  mesh(hammer, box, 0x718b96, 0, 0.035, -0.14, 0.29, 0.14, 0.13);
  const sign = group(root, 0, 0.73, -0.32);
  mesh(sign, box, teal, 0, 0.37, 0, 0.63, 0.48, 0.065);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4;
      oval(sign, 0xfff1cd, Math.cos(a) * 0.115, 0.37 + Math.sin(a) * 0.115, side * 0.039, 0.075, 0.075, 0.02);
    }
    oval(sign, 0xfbbb4b, 0, 0.37, side * 0.045, 0.08, 0.08, 0.025);
  }

  const dialog = document.querySelector("#crafting");
  const grid = dialog.querySelector(".recipe-grid");
  const info = document.querySelector("#recipe-info");
  const craft = document.querySelector("#craft-planter");
  const close = document.querySelector("#crafting-close");
  const ingredients = document.querySelector("#recipe-ingredients");
  const preview = dialog.querySelector(".recipe-preview use");
  const title = document.querySelector("#recipe-name");
  let selected = recipes[0];

  const tiles = [wick, ...recipes].map(recipe => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "recipe-tile";
    tile.setAttribute("aria-controls", "recipe-card");
    tile.innerHTML = `<svg viewBox="0 0 100 96" aria-hidden="true"><use href="#${recipe.id}"/></svg>
      <span class="recipe-owned" aria-hidden="true"></span><span class="recipe-label"></span>`;
    const owned = tile.querySelector(".recipe-owned");
    tile.querySelector(".recipe-label").textContent = recipe.name;
    tile.onclick = () => {
      selected = recipe;
      refresh();
    };
    grid.append(tile);
    return { recipe, tile, owned };
  });

  const missingSupplies = recipe => Object.entries(recipe.ingredients)
    .filter(([crop, amount]) => patch.harvest[crop] < amount);
  function showStatus(text) {
    info.textContent = text;
  }
  function refresh() {
    for (const { recipe, tile, owned } of tiles) {
      tile.hidden = recipe === wick && patch.trail !== "accepted" && patch.trail !== "ready";
      if (recipe === moonflowerLantern) tile.hidden = patch.hollow.stage !== "open";
      const count = patch.made(recipe.id) ? 1 : 0;
      owned.textContent = count;
      tile.setAttribute("aria-label", recipe.name + ", owned " + count);
      tile.setAttribute("aria-pressed", String(recipe === selected));
      tile.classList.toggle("missing", count === 0 && missingSupplies(recipe).length > 0);
    }
    const made = patch.made(selected.id);
    const missing = missingSupplies(selected);
    title.textContent = selected.name;
    preview.setAttribute("href", "#" + selected.id);
    ingredients.replaceChildren();
    for (const [crop, amount] of Object.entries(selected.ingredients)) {
      const row = document.createElement("div");
      row.className = "recipe-ingredient";
      row.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#${crop}"/></svg><span></span><span></span>`;
      row.children[1].textContent = ingredientNames[crop];
      row.children[2].textContent = patch.harvest[crop] + "/" + amount;
      row.children[2].classList.toggle("short", !made && patch.harvest[crop] < amount);
      ingredients.append(row);
    }
    let status = "";
    if (made && selected === wick) status = "Light the lantern north of Lark.";
    else if (made) status = isPlaced(selected.id) ? "In your cottage." : "Ready to place in your cottage.";
    else if (selected.id === "daisy-planter" && !patch.planter) status = "Harvest a daisy to learn this recipe.";
    else if (missing.length) status = "Gather the missing ingredients.";
    showStatus(status);
    craft.textContent = made ? "Crafted" : "Craft";
    craft.disabled = made || missing.length > 0;
  }
  craft.onclick = () => {
    if (!patch.craft(selected.id)) {
      showStatus("Couldn’t save. Your ingredients are safe.");
      return;
    }
    play("pickup");
    refresh();
    tiles.find(({ recipe }) => recipe === selected).tile.focus();
  };
  close.onclick = () => dialog.close();
  return { root, dialog, open() {
    if (patch.trail === "accepted" || patch.trail === "ready") selected = wick;
    else if (selected === wick && trailOpen(patch.trail)) selected = recipes[0];
    refresh();
    dialog.showModal();
    tiles.find(({ recipe }) => recipe === selected).tile.focus();
  } };
}
