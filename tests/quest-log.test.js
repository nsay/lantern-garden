import assert from "node:assert/strict";
import test from "node:test";
import { questEntries } from "../src/quest-log.js";

const lantern = { x: 0, z: 0 };
const berries = { name: "Berries", place: "Hearth Hill", prize: "Berry stool", total: 3 };

function entries({ stage = "meet", placed = false, picnic = "invite", mat = null,
  trail = "waiting", hollow = "waiting", fern = 0, lark = 0, found = 0 } = {}) {
  return questEntries(
    { stage, lantern: placed ? lantern : null, picnic: { step: picnic, found: [false, false], mat } },
    { trail, hollow: { stage: hollow }, hearts: id => id === "fern" ? fern : lark, harvest: {} },
    [{ ...berries, found }],
  );
}

test("quests remain out of the log until the player starts them", () => {
  assert.deepEqual(entries(), []);
  assert.deepEqual(entries({ stage: "seed", trail: "accepted", fern: 1, found: 1 })
    .map(({ title, complete }) => [title, complete]), [
    ["Moth’s lantern", false], ["A Light in the Mist", false],
    ["A bookmark for Fern", false], ["Berries collection", false],
  ]);
});

test("new offers stay out of the log while earlier completions remain visible", () => {
  assert.deepEqual(entries({ stage: "lantern", placed: true, trail: "found", lark: 3, found: 3 })
    .map(({ title, complete }) => [title, complete]), [
    ["Moth’s lantern", true], ["A Light in the Mist", true],
    ["Lark’s little concert", true], ["Berries collection", true],
  ]);
  assert.deepEqual(entries({ stage: "lantern", placed: true, picnic: "hunt", trail: "found", hollow: "seed" })
    .filter(entry => !entry.complete).map(entry => entry.title), ["Pip’s picnic", "Moonflower Hollow"]);
  assert.ok(entries({ stage: "lantern", placed: true, picnic: "decorate", mat: lantern, trail: "found", hollow: "open" })
    .every(entry => entry.complete));
});
