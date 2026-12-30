import { group, oval } from "./garden.js";

const key = "lantern-garden:friends-v1";
const treasures = [
  { name: "acorn", hint: "Look for an acorn in Whispering Woods." },
  { name: "crystal", hint: "Look for a crystal by Moonbeam Creek." },
  { name: "berry", hint: "Look for a berry on Hearth Hill." },
];

const stories = {
  moth: {
    name: "Moth",
    requests: ["Could an acorn cap fit on my head?", "Does a crystal glow like the moon?", "Could a berry give my door a splash of color?"],
    replies: ["Just my size! I’ll wear an acorn hat on rainy nights.", "Oh! A tiny moon you can carry in your pocket.", "Berry bright! Now I’ll find my door even when I’m sleepy."],
    chats: ["I tried counting stars. I got to seven and fell asleep.", "Your glowflower is my favorite night-light.", "I saved you a seat on my favorite leaf."],
    reward: "I made a pink blossom for my hair. It reminds me of you!",
  },
  pip: {
    name: "Pip",
    requests: ["Could I use an acorn cap for my tea?", "Could a crystal guide my leaf boat home?", "Can you show me a berry for my picnic pie?"],
    replies: ["An acorn cap! Two drops of tea and it’s full.", "That sparkle will guide me home. All aboard!", "Berry pie! I’ll make a tiny one for each firefly."],
    chats: ["I taught the fireflies to play hide-and-seek. They keep glowing!", "I made a big splash today. The pond splashed back.", "I saved you the crunchiest leaf to jump on."],
    reward: "I’ll wear this golden flower to every picnic we have!",
  },
};

function blossom(parent, x, y, color) {
  const flower = group(parent, x, y, 0.22);
  for (let i = 0; i < 5; i++) {
    const angle = i * Math.PI * 2 / 5;
    oval(flower, color, Math.cos(angle) * 0.118, Math.sin(angle) * 0.118, 0, 0.094, 0.094, 0.065);
  }
  oval(flower, 0xfff2ad, 0, 0, 0.06, 0.085, 0.085, 0.065);
  return flower;
}

export function makeFriends(moth, pip, pack, saveNotice, play) {
  const flowers = {
    moth: blossom(moth, -0.25, 0.48, 0xff749c),
    pip: blossom(pip, 0.45, 1.03, 0xffab36),
  };
  const shared = { moth: [], pip: [] };
  const visits = { moth: 0, pip: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    for (const id of Object.keys(shared)) {
      if (Array.isArray(saved?.[id])) {
        shared[id] = treasures.map(item => item.name).filter(name => saved[id].includes(name));
      }
    }
  } catch {
    saveNotice.hidden = false;
  }
  for (const id of Object.keys(shared)) flowers[id].visible = shared[id].length === treasures.length;

  function hearts(id) {
    return "♥".repeat(shared[id].length) + "♡".repeat(treasures.length - shared[id].length);
  }

  function talk(id) {
    const story = stories[id];
    const seen = shared[id];
    const say = (text, button = "See you!", next, item) => ({
      name: story.name, text, button, next, item,
    });
    const i = treasures.findIndex((item, index) => !seen.includes(item.name) && pack.count(index));
    if (i < 0) {
      const missing = treasures.filter(item => !seen.includes(item.name));
      const visit = visits[id]++;
      if (missing.length) {
        const item = missing[visit % missing.length];
        return say(item.hint + " Come show me!", "Let’s explore!", null, item.name);
      }
      return say(story.chats[visit % story.chats.length]);
    }
    return say(story.requests[i], "Show " + treasures[i].name, () => {
      seen.push(treasures[i].name);
      play("pickup");
      try {
        localStorage.setItem(key, JSON.stringify(shared));
      } catch {
        saveNotice.hidden = false;
      }
      if (seen.length === treasures.length) {
        flowers[id].visible = true;
        return say(story.replies[i], "Best friends!", () => say(story.reward));
      }
      return say(story.replies[i]);
    }, treasures[i].name);
  }
  return { hearts, talk, level: id => shared[id].length };
}
