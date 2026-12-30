// Keep the icon and its noun on one line, including on narrow phones.
export function itemText(element, text, item) {
  element.textContent = text;
  if (!item) return;
  const start = text.indexOf(item);
  if (start < 0) return;
  const word = document.createElement("span");
  word.className = "request-item";
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const use = document.createElementNS(svg.namespaceURI, "use");
  use.setAttribute("href", "#" + item);
  svg.setAttribute("aria-hidden", "true");
  svg.append(use);
  word.append(svg, item);
  element.replaceChildren(text.slice(0, start), word, text.slice(start + item.length));
}

export function makeConversation() {
  const dialog = document.querySelector("#visit");
  const title = dialog.querySelector("h2");
  const message = dialog.querySelector("#story");
  const level = dialog.querySelector(".friend-level");
  const action = dialog.querySelector("button");
  const close = dialog.querySelector(".farewell");
  const dismissDialog = () => dialog.close();

  function show({ id, name, hearts, text, item, button, accept, letter = false, dismiss = "Close", onDismiss = dismissDialog }) {
    title.textContent = letter ? "From " + name : name;
    dialog.classList.toggle("letter", letter);
    dialog.querySelector(".portrait use").setAttribute("href", "#" + id + "-face");
    level.setAttribute("aria-label", hearts + " of 3 friendship hearts");
    level.textContent = "♥".repeat(hearts) + "♡".repeat(3 - hearts);
    itemText(message, text, item);
    action.hidden = !button;
    action.onclick = accept ?? null;
    itemText(action, button ?? "", item);
    close.textContent = dismiss;
    close.onclick = onDismiss;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    (action.hidden ? close : action).focus({ preventScroll: true });
  }
  return { dialog, show };
}
