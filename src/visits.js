export const neighbors = [
  {
    id: "fern", name: "Fern", x: -10.2, z: 0.65, place: "Whispering Woods", crop: "daisy",
    title: "A bookmark for Fern",
    request: "I’m reading a very long story. I keep losing my page when I fall asleep! Could I press a daisy between the pages?",
    thanks: "There! Page forty-two, right where the dragon sneezes. Look in Friends for a letter from me.",
    letter: "Your daisy worked! I finished the story. The dragon was allergic to knights. I stitched you a pair of bunny ears for listening to stories with.\n\nLove, Fern",
    chat: "I lent my book to a snail. He’s still on the first page, but he says it’s wonderful.",
    gift: { id: "ears", field: "hat", label: "Bunny ears" },
  },
  {
    id: "lark", name: "Lark", x: 7.45, z: 2.45, place: "Moonbeam Creek", crop: "strawberry",
    title: "Lark’s little concert",
    request: "I’m singing my first solo across the creek. My beak goes dry just thinking about it. Could you spare a juicy strawberry?",
    thanks: "Mi mi mi… much better! I’ll tell you how it went in a letter. Check Friends!",
    letter: "I ate your strawberry and sang the whole song. Halfway through, a little voice sang back. My first duet was with my echo! I made you a cap with one of my lucky blue feathers.\n\nChirps, Lark",
    chat: "I tried singing a round with my echo. We both forgot the words at exactly the same time!",
    gift: { id: "plume", field: "hat", label: "Blue plume" },
  },
];

export function loadVisits(saved) {
  return Object.fromEntries(neighbors.map(({ id }) => [id, [1, 2, 3].includes(saved?.[id]) ? saved[id] : 0]));
}

// Hearts record meeting, giving one crop, then opening the thank-you letter.
export function advanceVisit(garden, id, action, persist) {
  const person = neighbors.find(n => n.id === id);
  const hearts = garden.visits[id];
  if (!person || hearts >= 3 || action !== ["meet", "give", "read"][hearts]) return false;
  const harvest = { ...garden.harvest };
  if (action === "give") {
    if (!harvest[person.crop]) return false;
    harvest[person.crop]--;
  }
  const visits = { ...garden.visits, [id]: hearts + 1 };
  if (!persist({ ...garden, visits, harvest })) return false;
  Object.assign(garden.harvest, harvest);
  garden.visits = visits;
  return true;
}
