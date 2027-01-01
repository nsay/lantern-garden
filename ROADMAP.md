# Lantern Garden — Roadmap

The playable build includes **Phases 1–12**, daily weather from **Phase 13**, and Moonflower Hollow from **Phase 14**.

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
- Separate Found and Harvest grids with individual items, faded icons for missing items, and Glow Coins in the header.
- A dedicated quest panel and neutral friend cards with explicit Talk actions.
- A repair to the cottage wall and a butterfly flight path that clears the doorway.

## Phase 7 · Gardening and harvesting

The first playtest felt crowded around the cottage. The four beds now have their own space on Bloom Isle, across a bridge south of Hearth Hill. Existing plants keep their bed positions and watering times. Try a daisy (20 seconds), strawberry (40 seconds), or peach (60 seconds). Seeds are free. Each crop stays in its bed until harvest. Water once, return to harvest, and plant again. Check the Harvest tab in the Backpack. The nine permanent discoveries and two story flowers stay separate.

### Playtest checks

- Browser checks covered a fresh garden and an existing save, reloads while growing and after harvest, and planting again. Desktop and simulated mobile checks included touch, landscape, portrait, night lighting, and muted effects.
- On a physical phone, check whether players find the path from the cottage to Bloom Isle, recognize a ripe plant, and find their harvests in the Backpack.

## Phase 7.5 · Controller playtest

Check the left stick at different speeds, D-pad navigation, nearby interactions, placement, menu shortcuts, and reconnecting. The first hardware target is a Bluetooth Switch Pro Controller on macOS. Browser checks used simulated gamepad input. Confirm the face button layout on the actual controller.

## Phase 8.1 · Maple’s Market

Follow the path into Whispering Woods to sell harvested daisies, strawberries, and peaches. Check the offer for one item or a whole stack, cancel once, then sell. Reopen the Backpack after reloading to verify both the harvest counts and the Glow Coin balance. Existing gardens start with zero coins and keep their harvests.

## Phase 8.2 · Shopping

Sell a daisy and buy the Daisy pin. Try it on, save the outfit, and reload. Check that the pin stays equipped, the balance is correct, and Maple marks it as owned. Save up for Star lights and try switching them off inside the cottage.

## Phase 8.3 · Garden expansion

Sell a peach to unlock sunflowers in Maple’s Garden tab. Check that the original seeds are still free. Unlock blueberries and both side beds, water the new crops, reload, and sell the harvest. Verify both new seeds remain available.

## Phase 9 · More neighbors

Meet Fern and Lark in either order. Decline a gift once and check the Backpack. Give a crop, reload, and open the new letter in Friends. Try on the gift, save, and revisit the neighbor to hear what happened. Check the map and Quests for both friends.

## Phase 10 · Crafting

Harvest a daisy to learn the first recipe at the Bloom Isle workbench. Craft one daisy planter with three daisies. Enter the cottage, open **Crafted furniture**, and pick a golden spot. The workbench also offers five other recipes in its scrollable grid. Cancel placement once and reload to check that the placement option returns. Check that the planter stays put after reloading and that Found, Glow Coins, and other crops are unchanged.

## Phase 11 · Waterfall Grove

Talk to Lark, craft a lantern wick on Bloom Isle, and follow the west bank of Moonbeam Creek north to the trail lantern. Light it and check the new route on the map. Cross the wooden footbridge to collect the Mistdrop. Reload to check the open trail, completed quest, and Backpack discovery.

## Phase 12 · Butterfly catching

Watch for the Goldenwing on the far side of the Waterfall Grove bridge. Try while it’s flying, then catch it when it rests. It flies between two flowers until caught. Reload and check that the Goldenwing stays in Collections and disappears from the grove.

## Phase 13 · Living world (in progress)

Daily weather uses the local calendar. Try rain in both sky modes and check that dry Bloom Isle beds begin growing immediately. Switch back to clear skies and confirm the existing timers keep running. Reload to restore automatic weather.

## Phase 14 · Moonflower Hollow

After finding the Mistdrop, return to Lark for a seed. Grow the moonflower by the overgrown lantern in Waterfall Grove. The bloom opens a permanent path into the hollow in either sky mode. Revisit the patch to pick more moonflowers and craft a lantern for the cottage.

## Later phases

These are proposed gameplay milestones. Each row describes one experience to test before expanding that feature.

| Phase | Planned features | First playable check |
| --- | --- | --- |
| 13 · Living world | Time of day, seasonal events, and visiting merchants | Return after several days to a changed scene with healthy crops and a way to revisit missed activities. |
| Progression | More lantern restorations, cottage upgrades, and achievements | Revisit a new place opened by a restored lantern. |
| 15 · Visual polish | Character animation, lighting, scenery, transitions, and mobile performance | Walk the island, enter the cottage, and return in both lighting modes on an iPhone. Check movement, visibility, and frame stability. |

## Review each milestone

1. Read the relevant design notes and check the current game before editing.
2. Run `npm run build`. Play through the new feature from a fresh garden and an existing save. Reload during the activity and after finishing it.
3. Check one-handed touch controls, desktop controls, portrait and landscape layouts, and audio settings. Record which checks used a physical phone.
4. Update the private playtest when the change is ready for review. Record feedback and revise the milestone as needed.
5. After approval, update these guides, commit the reviewed work, and push when requested. Verify the GitHub branch and the published playtest separately.
