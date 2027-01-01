import { group, oval, shadow } from "./garden.js";
import { questTitles } from "./quest.js";
import { neighbors } from "./visits.js";

export function larkQuestOffer(patch) {
  if (patch.trail === "waiting") return "trail";
  if (patch.trail === "found" && patch.hollow.stage === "waiting") return "hollow";
  return null;
}

function makeNeighbor(scene, person) {
  const rabbit = person.id === "fern";
  const fur = rabbit ? 0xffdda6 : 0x529fe1;
  const cream = 0xfff4da;
  const root = group(scene, person.x, 0, person.z);
  shadow(root, 0, 0, 0.83, 0.6);
  const body = group(root, 0, 0, 0);
  const head = group(body, 0, 0.86, 0);
  oval(body, rabbit ? 0x56a67d : fur, 0, 0.42, 0, 0.37, 0.39, 0.32);
  oval(body, cream, 0, 0.39, 0.16, 0.25, 0.26, 0.19);
  oval(head, fur, 0, 0, 0, 0.48, 0.41, 0.41);
  oval(head, cream, 0, -0.12, 0.27, 0.29, 0.17, 0.15);
  for (const side of [-1, 1]) {
    oval(body, rabbit ? cream : 0xffaf39, side*0.18, 0.1, 0.08, 0.16, 0.104, 0.19);
    oval(body, rabbit ? fur : 0x3269bd, side*0.34, 0.43, 0.02, 0.12, 0.22, 0.16).rotation.z = side*0.39;
    oval(head, 0x402743, side*0.186, 0, 0.382, 0.049, 0.066, 0.039);
    oval(head, 0xffffff, side*0.186-0.012, 0.023, 0.419, 0.016, 0.018, 0.012);
    oval(head, 0xff9185, side*0.293, -0.086, 0.309, 0.077, 0.041, 0.03);
    if (rabbit) {
      const ear = group(head, side*0.22, 0.51, 0);
      ear.rotation.z = -side*0.26;
      oval(ear, fur, 0, 0, 0, 0.15, 0.37, 0.125);
      oval(ear, 0xf89990, 0, 0, 0.075, 0.089, 0.28, 0.066);
    } else {
      oval(head, 0x3274bf, side*0.07, 0.4, 0, 0.08, 0.18, 0.08).rotation.z = side*0.55;
    }
  }
  oval(head, rabbit ? 0x74404a : 0xffa523, 0, -0.086, 0.43, rabbit ? 0.056 : 0.13, 0.056, rabbit ? 0.04 : 0.15);
  oval(body, rabbit ? 0x267556 : 0xff715c, 0, 0.565, 0, 0.39, 0.092, 0.355);
  const badge = group(body, 0.15, 0.55, 0.35);
  for (let i=0; i<5; i++) oval(badge, rabbit ? cream : 0xfe3858, Math.cos(i*1.257)*0.064, Math.sin(i*1.257)*0.064, 0, 0.047, 0.047, 0.035);
  oval(badge, 0xffc021, 0, 0, 0.025, 0.05, 0.05, 0.04);
  return { ...person, root, animate(t, player, hearts) {
    const dx = player.x-person.x, dz = player.z-person.z;
    body.rotation.y = Math.hypot(dx,dz) < 3 ? Math.atan2(dx,dz) : 0;
    head.rotation.z = 0.09*Math.sin(t*(rabbit ? 1.9 : 3.1));
    body.position.y = rabbit ? 0 : Math.max(0, Math.sin(t*3))**6*0.16;
    badge.visible = hearts >= 2;
  } };
}

export function makeNeighbors(scene, patch, play, wardrobe, conversation) {
  const residents = neighbors.map(person => makeNeighbor(scene, person));
  const shortcut = document.querySelector('[data-panel="friends"]');
  function hasLetter({ id, gift }) {
    return patch.hearts(id) >= 2 && !wardrobe.hasSavedGift(gift.id);
  }
  function updateMail() {
    const unread = neighbors.some(n => patch.hearts(n.id) === 2);
    const hasMail = neighbors.some(hasLetter);
    shortcut.classList.toggle("mail", hasMail);
    shortcut.setAttribute("aria-description", unread ? "New mail" : hasMail ? "Letters available" : "View friendships and letters");
  }
  updateMail();
  wardrobe.dialog.addEventListener("close", updateMail);

  function visit(person, letter = false, offerTrail = true) {
    const { id, name, crop, gift } = person;
    function show(text, options = {}) {
      conversation.show({ id, name, hearts: patch.hearts(id), text, letter, ...options });
    }
    function advance(step) {
      if (!patch.advance(id, step)) {
        show("I couldn’t save our visit. Please try again.");
        return false;
      }
      play("pickup");
      updateMail();
      return true;
    }
    const hearts = patch.hearts(id);
    const questOffer = offerTrail && id === "lark" ? larkQuestOffer(patch) : null;
    if (letter) {
      if (hearts === 3 || (hearts === 2 && advance("read"))) {
        show(person.letter, {
          button: "Try on · " + gift.label,
          accept() { conversation.dialog.close(); wardrobe.open(gift); },
        });
      }
    } else if (questOffer === "trail") {
      show("I used to sing with the waterfall. Now the trail lantern is out and the mist is too thick! Will you make a wick at the Bloom Isle workbench?", {
        questTitle: questTitles.trail,
        button: "I’ll light the trail", dismiss: "Just chat",
        onDismiss: () => visit(person, false, false),
        accept() {
          if (!patch.progressTrail("accepted")) return show("I couldn’t save our plan. Please try again.");
          play("pickup");
          show("Bring two daisies and a peach to the workbench. Then follow this bank north to the lantern!", {
            button: "Keep talking", accept: () => visit(person),
          });
        },
      });
    } else if (questOffer === "hollow") {
      show("You found the Mistdrop! Across the bridge, there’s another lantern tangled in vines. Plant this moonflower beside it. I think the bloom can wake the lantern.", {
        questTitle: questTitles.hollow,
        button: "Take moonflower seed", dismiss: "Just chat",
        onDismiss: () => visit(person, false, false),
        accept() {
          if (!patch.acceptHollow()) return show("I couldn’t save our plan. Please try again.");
          play("pickup");
          show("Follow the stones east from the bridge to the soil patch by the vines. Plant the seed and give it a drink. It’ll bloom in sunshine or moonlight.", {
            button: "Keep talking", accept: () => visit(person),
          });
        },
      });
    } else if (hearts < 2) {
      if (!hearts && !advance("meet")) return;
      const count = patch.harvest[crop];
      const questTitle = hearts === 0 ? person.title : null;
      if (!count) return show(person.request + "\n\nGrow one on Bloom Isle.", { questTitle });
      show(person.request, {
        questTitle,
        button: "Give 1 " + crop + " · " + count + " in bag", dismiss: "Maybe later",
        accept() { if (advance("give")) visit(person); },
      });
    } else show(hearts === 2 ? person.thanks : person.chat);
  }
  return { residents, visit, hasLetter };
}
