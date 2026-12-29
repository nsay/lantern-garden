# Lantern Garden — Roadmap

The playable build includes **Phases 1–5** and the first round of playtest feedback. **Phase 6** character customization is ready for playtesting.

The goal is a garden worth revisiting, with a short story to follow and room for the player to choose her own activity. Build one playable phase at a time. Use feedback from the private playtest to adjust the order and scope.

[Setup and controls](README.md) · [Game design](GAME_DESIGN.md)

## Completed

| Phase | Playable result |
| --- | --- |
| Prototype | Moth’s glowflower and lantern story, followed by Pip’s firefly picnic |
| 1 · Island | Four walkable regions, a closer camera, woodland acorns, and two creek crossings |
| 1.5 · Movement | One-handed drag steering, direct taps, and desktop keyboard movement |
| 2 · Cottage | Enter Hearth Hill’s cottage, rearrange furniture, change colors, and save the room |
| 3 · Backpack | Nine discoveries across three sets, with a movable reward for each complete set |
| 4 · Friendships | Show finds to Moth and Pip, earn hearts, unlock blossoms, and chat again |
| 5 · Audio | Original garden music, interaction sounds, and saved music and effects preferences |

### Playtest improvements

- Five visible shortcuts for Backpack, Friends, Quests, Map, and Settings.
- An illustrated map with player and friend portraits, a legend, and both creek crossings.
- Inventory stacks with counts, full-color finds, and faded previews of missing items.
- A dedicated quest panel and neutral friend cards with explicit Talk actions.
- A repair to the cottage wall and a butterfly flight path that clears the doorway.

## Phase 6 · Make the gardener her own

**First playable step.** Put a wardrobe in the cottage. Let the player open it, preview two different outfits on her moving 3D character, choose one, and see it outdoors after a reload. Start with the existing appearance as the default for returning players.

### Implemented for playtesting

- [x] Give the gardener a name and make it editable later.
- [x] Offer skin tones, hairstyles, and hair colors.
- [x] Offer dresses, mix-and-match shirts and pants, shoes, hats, bows, and accessories.
- [x] Show changes immediately on a 3D preview. Provide clear Save and Cancel actions.
- [x] Refine facial expressions, proportions, and walking animations. Check that clothes fit while walking and watering.
- [x] Reflect the chosen look in the map portrait so the player can recognize herself.
- [x] Save appearance locally and load older gardens with a valid default outfit.

### Before calling Phase 6 complete

A new player can find the wardrobe, try an outfit, cancel, and return to the original look. A returning player can save a new look, leave the cottage, and reload with the same appearance, quest progress, items, friendships, and furniture. Check both flows on a small phone screen and desktop.

During the first child playtest, watch whether she finds the wardrobe by herself and whether she returns to change outfits again.

## Later phases

These are proposed gameplay milestones. Each row describes one experience to test before expanding that feature.

| Phase | Planned features | First playable check |
| --- | --- | --- |
| 7 · Gardening and harvesting | Seeds, flower beds, fruit, watering, growth, and rearranging plants | Plant a seed, come back to a healthy plant, harvest it, and plant again. Keep Moth’s and Pip’s story flowers safe. |
| 8 · Economy and shopping | Glow Coins, selling harvests, a merchant, seeds, clothes, and decorations | Sell a harvest, buy an item, use it, and reload with the correct balance and purchase. |
| 9 · More neighbors | New friends, personal stories, letters, gifts, and friendship rewards | Meet a neighbor, complete a request, and receive a follow-up letter that remembers the visit. |
| 10 · Crafting | Gather materials, discover recipes, and make furniture | Craft and place one item. Verify the correct supplies were used and the discovery record is intact. |
| 11 · World expansion | Beaches, forests, waterfalls, caves, and new buildings | Restore a lantern, open a trail to one new area, and find the route on the map after returning. |
| 12 · Activities | Fishing, bug catching, treasure hunting, and cooking | Start with one activity, such as catching a butterfly with one hand. Let the player retry freely and keep the discovery. |
| 13 · Living world | Weather, time of day, seasonal events, and visiting merchants | Return after several days to a changed scene with healthy crops and a way to revisit missed activities. |
| 14 · Progression | Collection books, achievements, home upgrades, and connected lantern unlocks | Find a restored lantern in the collection book and revisit its permanent island change. |
| 15 · Visual polish | Character animation, lighting, scenery, transitions, and mobile performance | Walk the island, enter the cottage, and return in both lighting modes on an iPhone. Check movement, visibility, and frame stability. |

## Decisions to make as features connect

- **Before Phase 7**, decide how long growth takes and how repeat harvests fit alongside permanent discoveries. Include something a player can grow in one short visit.
- **Before Phase 8**, decide what the first harvest buys and how a player with zero coins can always start growing again.
- **Before Phase 11**, decide which neighbor introduces the first restoration site and what changes when it lights. Record the unlock independently of movable decorations.

## Review each milestone

1. Read the relevant design notes and check the current game before editing.
2. Run `npm run build`. Play through the new feature from a fresh garden and an existing save. Reload during the activity and after finishing it.
3. Check one-handed touch controls, desktop controls, portrait and landscape layouts, and audio settings. Record which checks used a physical phone.
4. Update the private playtest when the change is ready for review. Record feedback and revise the milestone as needed.
5. After approval, update these guides, commit the reviewed work, and push when requested. Verify the GitHub branch and the published playtest separately.
