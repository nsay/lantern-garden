# Lantern Garden iOS migration

The destination is a standalone iPhone game in Swift, SwiftUI and RealityKit. Work on `ios-native`, keep native code under [ios](ios/README.md), and keep the browser game runnable as the reference until the owner approves its retirement. GitHub remains the source of truth. Sync the branch through GitHub Desktop and use Xcode for device work. No CI or external service is required.

**Phases 1 and 2 are approved. Phase 3 is next.** The owner ran Phase 2 in Xcode on the iPhone 13 simulator and reported no issues. Physical iPhone verification remains pending. Pause new gameplay during migration. [ROADMAP.md](ROADMAP.md) retains its own numbering. Its proposed features are outside the parity baseline. Use [GAME_DESIGN.md](GAME_DESIGN.md) for intent and the running implementation for details that have advanced beyond the guide.

## Phase 2 review

The app opens at (−0.95, 0, 2.85) with the default sprout gardener. Drag to steer or tap open ground. Compare the same spawn, a rightward walk and a route across the pond with a fresh browser game. See [implementation details](IOS_ARCHITECTURE.md) and [local checks](ios/README.md). The can is built but hidden until a later watering action. No story, HUD or save data is active.

Validation on `ios-native` at `2229315` plus Phase 2 working changes used Xcode 27.3 (27C47), Swift 6 and an iOS 18.0 deployment target. Debug Simulator and unsigned generic device Release builds passed. Standalone Swift movement checks passed. Node 24.11.1 passed 32 tests and the production build with a chunk-size warning.

A temporary XCUITest harness outside the project drove a simulated iPhone 13 on iOS 27.3. Reviewed captures showed the idle blink, walking pose, tap ring, follow, drag and stop, a rejected pond tap, arrival on the opposite bank, a shrinking foreground pine, portrait and both landscape rotations, background and return. Sparks and pond rings changed across frames. These are visual checks, not automated image assertions.

Matched private WebKit and native captures show similar sprout height, face, boots and framing at 390 × 844 and 844 × 390 points. Native edges are sharper and highlights rotate with the character. The browser also shows HUD, friends and distant scenery. Temporary Z limits of ±8 keep the player in the populated meadow. Static interior trees can hide the gardener. Verify continuous gait and turn feel, edge gestures, rotation during a drag, Reduce Motion, the minimum OS, thermal load and performance on hardware. Future HUD controls need interception tests when added.

## Phase 1 visual review (historical)

The app opens directly on Lantern Meadow. Compare with a fresh browser garden under clear daylight. The native frame intentionally omits the HUD, gardener and characters. There is no input, progression or persistence. See [scene construction](IOS_ARCHITECTURE.md) and the [local acceptance checklist](ios/README.md).

| Capture | What to compare |
| --- | --- |
| 390 × 844 points | The pond is cropped at left. A coral pine stands below the path, with a narrow sandy crescent and water at the bottom. |
| 844 × 390 points | The lily pond fills the upper left, the stepping stones curve toward the center and the slatted bench sits at right. Foreground pines are cropped. |

The WebKit and Simulator captures agree on landmark positions and framing. Native contours are sharper. The shaded palette, speckles, contact shadows, ripple contrast and alpha-blended halos approximate the browser materials. Butterflies hold a pose. The native lighting is fixed to the clear twilight palette. Other weather, changing skies, distant regions and tree occlusion behavior are deferred.

Validation on ios-native at 552a455 plus Phase 1 working changes used Xcode 27.3 (27C47), Swift 6 and an iOS 18.0 deployment target. Debug built and launched on a simulated iPhone 13 running iOS 27.3. Separate captures verified both aspect ratios and successive frames showed changing ripples and sparks. Portrait used a one-build UISupportedInterfaceOrientations override. The final regular build retained all three orientations. Unsigned generic iOS Release compilation passed. Node 24.11.1 passed all 32 tests and the Vite production build, with a bundle size warning. The browser reference used that build in a private WKWebView.

Still check live rotation, Reduce Motion, background and resume, minimum-OS behavior, launch cost, memory, sustained frame pacing and color on a signed iPhone.

## Reference inventory

Browser baseline at `801b029`. Paths below are under `src/` unless indicated. Each row is a future regression checklist.

| Area | Behavior to preserve | Reference |
| --- | --- | --- |
| Presentation | Transparent WebGL over twilight gradients, warm key and cool fill, soft silhouettes, procedural terrain, day/night toggle, daily local weather and temporary overrides | main.js, style.css, garden.js, weather.js |
| Navigation | Camera-relative drag and release, tap routing, nearby interactions, keyboard movement, gamepad speeds, prompts, menu navigation and placement | controls.js, walking.js, gamepad.js, main.js |
| Geography | Meadow pond, Whispering Woods, Maple’s Market, Moonbeam Creek bridge and stones, Hearth Hill cottage, Bloom Isle bridge, gated Grove and Hollow | island.js, garden.js, grove.js, hollow-scene.js, map.js |
| Stories | Moth’s seed, choice of plot, watering and movable lantern. Pip’s two fireflies, other plot, starflower and picnic | quest.js, main.js, conversation.js |
| Friends and discoveries | Nine unique acorns, crystals and berries across three sets, cottage rewards, showing finds to Moth and Pip without spending them, hearts and blossoms. Fern and Lark consume gifts and send letters | backpack.js, friends.js, neighbors.js, visits.js |
| Harvest and trade | Four initial beds, two side beds, daisies, strawberries, peaches, sunflowers and blueberries, rain watering, elapsed growth, stack sales, Glow Coins and permanent purchases | patch.js, harvest.js, catalog.js, market.js |
| Restoration and crafting | Workbench recipes, wick, trail lantern, Mistdrop, Goldenwing resting window, Lark’s moonflower seed, permanent Hollow access, repeat harvest and lantern recipe | crafting.js, recipes.js, trail.js, butterfly.js, hollow.js |
| Home and identity | Separate room, placement spots, rug colors, earned and crafted furniture, name, outfits, preview, save and map portrait | cottage.js, wardrobe.js, wardrobe-icons.js, gardener.js |
| Interface and sound | Backpack tabs, Friends, active/completed Quests, illustrated Map, Settings, dialogue, controls, independent music/effects and reduced motion | ../index.html, style.css, quest-log.js, map.js, audio.js, ../public/audio/ |

The four public assets are dusk, pickup, water and wood MP3s. Models and much of the artwork come from code, inline SVG and canvas. DM Sans and Fraunces come through npm. Review asset and font distribution rights before native bundling.

## Migration gates

| Phase | Accept when |
| --- | --- |
| 0 · Foundation | The shared scheme builds, the fixed test scene renders on Simulator and iPhone without camera access, rotation and relaunch work, and the web baseline still passes. Record [local checks](ios/README.md). |
| 1 · Visual identity and Lantern Meadow | Compare matched portrait and landscape captures of meadow layout, pond, trees, palette, shadows and framing against the browser. Approve the look on a phone. |
| 2 · Player and movement | Gardener scale, stride, turns and follow match. Drag stops on release, taps route around the pond, and touches on UI never start walking. |
| 3 · First playable introduction | From a fresh save meet Moth, find the seed, choose either plot, water, return and place the lantern. Relaunch mid-story and after placement without losing progress. |
| 4 · Core systems | Complete Pip’s story, exercise dialogue, quests, inventory, friendship and reward rules with fixtures for unopened regions. Verify save upgrades and write failures. |
| 5 · World expansion | Walk both creek crossings and the island bridges. Verify map alignment, collision, entrances, locked paths and butterfly timing. Use fixtures for economy-dependent gates. |
| 6 · Farming and economy | Replace fixtures with real planting, rain, trade, gifts, crafting and restoration. Reach the Hollow naturally. Reload without duplicate rewards or lost supplies. |
| 7 · Customization and interiors | Preview, cancel and save an outfit. Verify matching portrait, cottage entry/exit, furniture ownership, placement and rug persistence. |
| 8 · Atmosphere and polish | Check water, weather, sky, sound toggles, motion settings, readable controls and sustained frame pacing on target phones. |
| 9 · Parity and testing | Replay every inventory row on fresh and returning gardens, including controller and keyboard checks where supported. Document and approve platform differences and the browser save transfer decision. |
| 10 · Resume development | After explicit approval, resume the original gameplay roadmap on iOS. Retiring the browser build requires a separate decision. |

**Stop after Phase 3 for a go/no-go review.** Compare the same first session side by side on iPhone. Record screenshots, one-thumb usability, time to place the lantern, save recovery, frame times, memory and heating. Decide whether to proceed, revise the prototype or retain the web game before funding the remaining port.

## Verification discipline

Use Node 24, `npm ci`, `node --test` and `npm run build` at the repository root. The ten test files cover crafting, gamepad mapping, harvest loading, Hollow, sales, quest visibility, shopping, trail, visits and weather. Port their cases alongside each Swift rule. They do not exercise rendering or native code.

Record the commit, Xcode and OS versions, device, configuration, commands and outcomes separately for source inspection, compilation, Simulator launch and physical play. A cloud worker without Xcode should mark native checks pending. See [architecture and risks](IOS_ARCHITECTURE.md).
