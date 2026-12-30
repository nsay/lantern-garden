// Standard Gamepad indices describe button positions, not printed labels.
const directions = ["up", "down", "left", "right"];
export function faceButtons(right) {
  return right ? ["back", "accept", "quests", "pack"] : ["accept", "back", "pack", "quests"];
}

export function stickMotion(x = 0, y = 0) {
  const length = Math.hypot(x, y);
  if (length <= 0.19) return null;
  return { x: x / length, y: y / length, speed: 5.4 * Math.min(1, (length - 0.19) / 0.81) };
}

export function neighbor(items, current, direction) {
  const vertical = direction === "up" || direction === "down";
  const sign = direction === "up" || direction === "left" ? -1 : 1;
  let best, score = Infinity;
  for (const item of items) {
    const dx = item.x - current.x, dy = item.y - current.y;
    const forward = sign * (vertical ? dy : dx);
    const across = Math.abs(vertical ? dx : dy);
    if (forward <= 0.01) continue;
    const distance = forward + across * 2;
    if (distance < score) {
      score = distance;
      best = item;
    }
  }
  return best;
}

function navigate(dialog, command) {
  const buttons = [...dialog.querySelectorAll("button:enabled")].filter(b => b.getClientRects().length);
  const focused = buttons.includes(document.activeElement) ? document.activeElement : buttons[0];
  if (!focused) return;
  if (command === "accept") return focused.click();
  if (!directions.includes(command)) return;
  const items = buttons.map(button => {
    const { x, y, width, height } = button.getBoundingClientRect();
    return { button, x: x + width / 2, y: y + height / 2 };
  });
  const next = neighbor(items, items.find(item => item.button === focused), command);
  if (next) {
    next.button.focus({ preventScroll: true });
    next.button.scrollIntoView({ block: "nearest", inline: "nearest" });
  } else if (command === "down" || command === "up") {
    const scrollArea = dialog.querySelector("[data-dialog-scroll]:not([inert])") ?? dialog;
    scrollArea.scrollBy(0, command === "down" ? 110 : -110);
  }
}

export function bindGamepad({ announce, handle, menu, backFromMenu }) {
  const settings = document.querySelector("#pad-settings");
  const layout = settings.querySelector("button");
  let id, index, right, previous = [], active = false, wasMoving = false;
  let held, repeatAt, lastDialog;
  function setActive(value) {
    active = value;
    document.body.classList.toggle("gamepad", value);
  }
  for (const event of ["pointerdown", "keydown"]) {
    window.addEventListener(event, () => setActive(false), true);
  }
  window.addEventListener("blur", () => setActive(false));
  function describe() {
    layout.textContent = right ? "Switch layout · A on right" : "Standard layout · A below";
  }
  layout.onclick = () => {
    right = !right;
    describe();
    try { localStorage.setItem("lantern-garden:pad:" + id, right ? "right" : "bottom"); } catch { /* Session only. */ }
  };
  function connect(pad) {
    index = pad.index;
    id = pad.id;
    right = /nintendo|switch|pro controller|057e/i.test(id);
    try {
      const saved = localStorage.getItem("lantern-garden:pad:" + id);
      if (saved) right = saved === "right";
    } catch { /* Use the detected layout. */ }
    previous = [];
    held = null;
    wasMoving = false;
    settings.hidden = false;
    describe();
    announce("Controller connected");
  }

  function poll(now) {
    if (!navigator.getGamepads || document.hidden || !document.hasFocus()) {
      if (active) setActive(false);
      return null;
    }
    let pads;
    try { pads = navigator.getGamepads(); } catch { return null; }
    const pad = pads[index] ?? Array.from(pads).find(p => p?.connected && p.buttons.length >= 10);
    if (!pad?.connected) {
      if (id !== undefined) {
        id = index = undefined;
        settings.hidden = true;
        if (active) announce("Controller disconnected");
        setActive(false);
      }
      return null;
    }
    if (id !== pad.id || index !== pad.index) connect(pad);
    const down = pad.buttons.map(b => b.pressed);
    const stick = stickMotion(pad.axes[0], pad.axes[1]);
    const pressed = down.findIndex((b, i) => b && !previous[i]);
    previous = down;
    if (!active && (pressed >= 0 || (stick && !wasMoving))) setActive(true);
    wasMoving = Boolean(stick);
    if (!active) return null;
    const dialog = [...document.querySelectorAll("dialog[open]")].at(-1);
    const actions = [...faceButtons(right), "friends", "map", null, null, null, "settings"];
    let command = actions[pressed];
    const direction = directions.find((_, i) => down[12 + i]);
    if (direction && (direction !== held || now >= repeatAt)) {
      command ??= direction;
      repeatAt = now + (direction === held ? 160 : 380);
    }
    held = direction;
    if (dialog && (dialog !== lastDialog || !dialog.contains(document.activeElement))) {
      [...dialog.querySelectorAll("button:enabled")].find(b => b.getClientRects().length)?.focus();
    }
    lastDialog = dialog;
    if (command) {
      if (dialog && command === "back") {
        if (dialog === menu) backFromMenu();
        else dialog.close();
      }
      else if (["pack", "quests", "friends", "map", "settings"].includes(command)) {
        if (!dialog || dialog === menu) {
          const same = menu.open && !document.getElementById(command).hidden;
          menu.close();
          if (!same) handle(command);
          lastDialog = null;
        }
      } else if (dialog) navigate(dialog, command);
      else handle(command);
    }
    return dialog || command ? null : stick;
  }
  return { poll, get active() { return active; } };
}
