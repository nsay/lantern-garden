import { bridgeX, gardenBridge } from "./island.js";
import { canWalk } from "./walking.js";

export function bindControls(canvas, { tap, interrupt, blocked, menu }) {
  let pointer = null;
  const keys = new Set();
  const directions = {
    ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
    ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
  };
  function reset() {
    pointer = null;
    keys.clear();
  }
  canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || pointer || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0, dragged: false };
  });
  function track(event) {
    if (pointer?.id !== event.pointerId) return;
    pointer.dx = event.clientX - pointer.x;
    pointer.dy = event.clientY - pointer.y;
    const distance = Math.hypot(pointer.dx, pointer.dy);
    if (!pointer.dragged && distance > 9) {
      pointer.dragged = true;
      if (!blocked()) interrupt();
    }
    // Let the anchor follow long swipes so a thumb can reverse at the edge.
    if (distance > 62) {
      pointer.dx *= 62 / distance;
      pointer.dy *= 62 / distance;
      pointer.x = event.clientX - pointer.dx;
      pointer.y = event.clientY - pointer.dy;
    }
  }
  canvas.addEventListener("pointermove", track);
  canvas.addEventListener("pointerup", event => {
    if (pointer?.id !== event.pointerId) return;
    track(event);
    const wasTap = !pointer.dragged;
    pointer = null;
    if (wasTap) tap(event);
  });
  for (const name of ["pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(name, event => {
      if (event.pointerId === pointer?.id) pointer = null;
    });
  }
  // A menu opened on pointerup must not receive the same tap as a click.
  canvas.addEventListener("touchend", event => event.preventDefault(), { passive: false });
  canvas.addEventListener("contextmenu", event => event.preventDefault());
  window.addEventListener("blur", reset);
  document.addEventListener("visibilitychange", reset);
  window.addEventListener("keydown", event => {
    if (event.target.closest?.("#wardrobe, #patch, #market, #visit, #reset-character") || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.code === "Escape" && !event.repeat) {
      event.preventDefault();
      reset();
      menu();
    }
    if (!directions[event.code] || blocked()) return;
    event.preventDefault();
    if (event.repeat) return;
    keys.add(event.code);
    interrupt();
  });
  window.addEventListener("keyup", event => keys.delete(event.code));

  return function readMovement() {
    if (blocked()) {
      keys.clear();
      return null;
    }
    let x = 0;
    let y = 0;
    let speed = 4.6;
    if (pointer?.dragged) {
      x = pointer.dx;
      y = pointer.dy;
      speed = Math.max(0, Math.hypot(x, y) - 8) / 54 * 5.4;
    } else {
      for (const key of keys) {
        x += directions[key][0];
        y += directions[key][1];
      }
    }
    const length = Math.hypot(x, y);
    if (!length || !speed) return null;
    return { x: x / length, y: y / length, speed };
  };
}

export function slide(position, dx, dz, allowed = canWalk) {
  const steps = Math.ceil(Math.hypot(dx, dz) / 0.08);
  for (let i = 0; i < steps; i++) {
    const x = position.x + dx / steps;
    const z = position.z + dz / steps;
    if (allowed(x, z)) position.set(x, 0, z);
    else if (allowed === canWalk && z >= gardenBridge.start && z <= gardenBridge.end &&
        Math.abs(position.x - bridgeX(position.z)) <= gardenBridge.halfWidth - 0.22) {
      // Follow the angled railing when a straight thumb drag reaches the side.
      const along = position.x + bridgeX(z) - bridgeX(position.z);
      if (allowed(along, z)) position.set(along, 0, z);
    } else if (allowed(x, position.z)) position.x = x;
    else if (allowed(position.x, z)) position.z = z;
  }
}
