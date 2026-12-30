# Lantern Garden — Roadmap

The playable build includes **Phases 1–7.5**. **Phase 8.1** is ready for a market playtest.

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
| 6 · Gardener | Cottage wardrobe, live outfit preview, editable name, saved appearance, and matching map portrait |

### Playtest improvements

- Five visible shortcuts for Backpack, Friends, Quests, Map, and Settings.
- An illustrated map with player and friend portraits, a legend, and both creek crossings.
- Inventory stacks with counts, full-color finds, and faded previews of missing items.
- A dedicated quest panel and neutral friend cards with explicit Talk actions.
- A repair to the cottage wall and a butterfly flight path that clears the doorway.

## Phase 7 · Gardening and harvesting

The first playtest felt crowded around the cottage. The four beds now have their own space on Bloom Isle, across a bridge south of Hearth Hill. Existing plants keep their bed positions and watering times. Try a daisy (20 seconds), strawberry (40 seconds), or peach (60 seconds). Seeds are free. Each crop stays in its bed until harvest. Water once, return to harvest, and plant again. Check the Harvest row in the Backpack. The nine permanent discoveries and two story flowers stay separate.

### Playtest checks

- Browser checks covered a fresh garden and an existing save, reloads while growing and after harvest, and planting again. Desktop and simulated mobile checks included touch, landscape, portrait, night lighting, and muted effects.
- On a physical phone, check whether players find the path from the cottage to Bloom Isle, recognize a ripe plant, and find their harvests in the Backpack.

## Phase 7.5 · Controller playtest

Check the left stick at different speeds, D-pad navigation, nearby interactions, placement, menu shortcuts, and reconnecting. The first hardware target is a Bluetooth Switch Pro Controller on macOS. Browser checks used simulated gamepad input. Confirm the face button layout on the actual controller.

## Phase 8.1 · Maple’s Market

Follow the path into Whispering Woods to sell harvested daisies, strawberries, and peaches. Check the offer for one item or a whole stack, cancel once, then sell. Reopen the Backpack after reloading to verify both the harvest counts and the Glow Coin balance. Existing gardens start with zero coins and keep their harvests.

## Later phases

These are proposed gameplay milestones. Each row describes one experience to test before expanding that feature.

| Phase | Planned features | First playable check |
| --- | --- | --- |
| 8.2 · Shopping | Purchasable items and ownership | Buy an item, use it, and reload with the correct balance and purchase. |
| 8.3 · Garden expansion | Premium seeds, extra beds, and price balancing | Grow a new crop while preserving free starter seeds. |
| 9 · More neighbors | New friends, personal stories, letters, gifts, and friendship rewards | Meet a neighbor, complete a request, and receive a follow-up letter that remembers the visit. |
| 10 · Crafting | Gather materials, discover recipes, and make furniture | Craft and place one item. Verify the correct supplies were used and the discovery record is intact. |
| 11 · World expansion | Beaches, forests, waterfalls, caves, and new buildings | Restore a lantern, open a trail to one new area, and find the route on the map after returning. |
| 12 · Activities | Fishing, bug catching, treasure hunting, and cooking | Start with one activity, such as catching a butterfly with one hand. Let the player retry freely and keep the discovery. |
| 13 · Living world | Weather, time of day, seasonal events, and visiting merchants | Return after several days to a changed scene with healthy crops and a way to revisit missed activities. |
| 14 · Progression | Collection books, achievements, home upgrades, and connected lantern unlocks | Find a restored lantern in the collection book and revisit its permanent island change. |
| 15 · Visual polish | Character animation, lighting, scenery, transitions, and mobile performance | Walk the island, enter the cottage, and return in both lighting modes on an iPhone. Check movement, visibility, and frame stability. |

## Decisions to make as features connect

- **Before Phase 8.2**, decide what the first harvest buys. Keep the three starter seeds free.
- **Before Phase 11**, decide which neighbor introduces the first restoration site and what changes when it lights. Record the unlock independently of movable decorations.

## Review each milestone

1. Read the relevant design notes and check the current game before editing.
2. Run `npm run build`. Play through the new feature from a fresh garden and an existing save. Reload during the activity and after finishing it.
3. Check one-handed touch controls, desktop controls, portrait and landscape layouts, and audio settings. Record which checks used a physical phone.
4. Update the private playtest when the change is ready for review. Record feedback and revise the milestone as needed.
5. After approval, update these guides, commit the reviewed work, and push when requested. Verify the GitHub branch and the published playtest separately.
