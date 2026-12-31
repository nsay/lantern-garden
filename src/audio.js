const key = "lantern-garden:audio";
const levels = { dusk: 0.29, pickup: 0.48, water: 0.58, wood: 0.72 };

export function makeAudio(saveNotice) {
  const controls = document.querySelector("#audio");
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    controls.hidden = true;
    return () => {};
  }

  const enabled = { music: true, effects: true };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    for (const id of Object.keys(enabled)) enabled[id] = saved?.[id] !== false;
  } catch {
    // Keep the defaults if browser storage is unavailable.
  }

  let context;
  let music;
  const buffers = new Map();
  const active = new Set();

  function load(name) {
    if (!buffers.has(name)) {
      const buffer = fetch("/audio/" + name + ".mp3")
        .then(response => {
          if (!response.ok) throw new Error(response.statusText);
          return response.arrayBuffer();
        })
        .then(bytes => context.decodeAudioData(bytes))
        .catch(() => {
          buffers.delete(name);
          return null;
        });
      buffers.set(name, buffer);
    }
    return buffers.get(name);
  }

  function start(name, buffer, loop) {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    const volume = context.createGain();
    volume.gain.value = levels[name];
    source.connect(volume).connect(context.destination);
    source.start();
    return source;
  }

  async function syncMusic() {
    if (!enabled.music) {
      music?.stop();
      music = null;
      return;
    }
    if (!context || music || document.hidden) return;
    const buffer = await load("dusk");
    if (buffer && enabled.music && !music && !document.hidden) music = start("dusk", buffer, true);
  }

  function stopEffects() {
    for (const source of active) source.stop();
    active.clear();
  }

  async function play(name) {
    if (!context || !enabled.effects || document.hidden) return;
    const when = performance.now();
    const buffer = await load(name);
    if (!buffer || !enabled.effects || document.hidden || performance.now() - when > 500) return;
    const source = start(name, buffer, false);
    active.add(source);
    source.onended = () => active.delete(source);
  }

  function unlock() {
    if (document.hidden || (!enabled.music && !enabled.effects)) return;
    if (!context) {
      try {
        context = new AudioContext();
      } catch {
        return;
      }
    }
    // Safari needs resume() within the input event, before any asynchronous work.
    if (context.state !== "running") context.resume().catch(() => {});
    if (enabled.effects) for (const name of ["pickup", "water", "wood"]) load(name);
    syncMusic();
  }

  window.addEventListener("pointerup", unlock, true);
  window.addEventListener("keydown", unlock, true);
  document.addEventListener("visibilitychange", () => {
    if (!context) return;
    if (document.hidden) {
      stopEffects();
      context.suspend().catch(() => {});
    } else unlock();
  });

  for (const button of controls.querySelectorAll("button")) {
    const id = button.id;
    const label = button.querySelector("span");
    const name = label.textContent;
    function refresh() {
      label.textContent = name + (enabled[id] ? " on" : " off");
      button.setAttribute("aria-pressed", String(enabled[id]));
    }
    refresh();
    button.onclick = () => {
      enabled[id] = !enabled[id];
      refresh();
      if (enabled[id]) unlock();
      else if (id === "music") syncMusic();
      else stopEffects();
      try {
        localStorage.setItem(key, JSON.stringify(enabled));
      } catch {
        saveNotice.hidden = false;
      }
    };
  }
  return play;
}
