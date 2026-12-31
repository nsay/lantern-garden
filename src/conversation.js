const references = {
  "fern-face": "Fern",
  "lark-face": "Lark",
  "moth-face": "Moth",
  "pip-face": "Pip",
  "lantern-wick": "lantern wicks?",
  "moonflower-lantern": "moonflower lanterns?",
  "daisy-planter": "daisy planters?",
  "berry-stool": "berry stools?",
  "crystal-lamp": "crystal lamps?",
  "bunny-plush": "bunny plush(?:es)?",
  "strawberry-cushion": "strawberry cushions?",
  "peach-table": "peach tables?",
  "flower-basket": "flower baskets?",
  "sunflower-lamp": "sunflower lamps?",
  "blueberry-vase": "blueberry vases?",
  moonflower: "moonflowers?(?! Hollow)",
  seed: "seeds?",
  fireflies: "firefl(?:y|ies)",
  acorn: "acorns?",
  crystal: "crystals?",
  berry: "berr(?:y|ies)",
  daisy: "dais(?:y|ies)",
  strawberry: "strawberr(?:y|ies)",
  peach: "peach(?:es)?",
  sunflower: "sunflowers?",
  blueberry: "blueberr(?:y|ies)",
  mistdrop: "Mistdrop",
  goldenwing: "Goldenwing(?: butterfly)?",
};

const referencePattern = new RegExp(String.raw`\b(?:${Object.entries(references)
  .map(([id, words]) => `(?<${id.replaceAll("-", "_")}>${words})`).join("|")})\b`, "gi");

// Keep each icon with its name when the text wraps.
export function referenceText(element, text) {
  const parts = [];
  let end = 0;
  for (const match of text.matchAll(referencePattern)) {
    const group = Object.keys(match.groups).find(key => match.groups[key] !== undefined);
    if (group.endsWith("_face") && match[0] !== references[group.replaceAll("_", "-")]) continue;
    const word = document.createElement("span");
    word.className = "request-item";
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS(svg.namespaceURI, "use");
    use.setAttribute("href", "#" + group.replaceAll("_", "-"));
    svg.setAttribute("aria-hidden", "true");
    svg.append(use);
    word.append(svg, match[0]);
    parts.push(text.slice(end, match.index), word);
    end = match.index + match[0].length;
  }
  element.replaceChildren(...parts, text.slice(end));
}

export function makeConversation() {
  const dialog = document.querySelector("#visit");
  const title = dialog.querySelector("h2");
  const message = dialog.querySelector("#story");
  const quest = dialog.querySelector(".quest-offer");
  const questName = dialog.querySelector("#visit-quest-title");
  const level = dialog.querySelector(".friend-level");
  const action = dialog.querySelector("button");
  const close = dialog.querySelector(".farewell");
  const dismissDialog = () => dialog.close();

  function show({ id, name, hearts, text, questTitle, button, accept, letter = false, dismiss = "Close", onDismiss = dismissDialog }) {
    title.textContent = letter ? "From " + name : name;
    dialog.classList.toggle("letter", letter);
    dialog.querySelector(".portrait use").setAttribute("href", "#" + id + "-face");
    level.setAttribute("aria-label", hearts + " of 3 friendship hearts");
    level.textContent = "♥".repeat(hearts) + "♡".repeat(3 - hearts);
    quest.hidden = !questTitle;
    questName.textContent = questTitle ?? "";
    referenceText(message, text);
    action.hidden = !button;
    action.onclick = accept ?? null;
    referenceText(action, button ?? "");
    close.textContent = dismiss;
    close.onclick = onDismiss;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    (action.hidden ? close : action).focus({ preventScroll: true });
  }
  return { dialog, show };
}
