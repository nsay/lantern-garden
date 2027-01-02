# Native architecture

## Phase 3 implementation

One iPhone app target, one shared scheme, Swift 6, generated Info.plist and no package dependencies. Use Xcode 16 or newer. **iOS 18.0** is the first iPhone SDK availability for both SwiftUI [RealityView](https://developer.apple.com/documentation/realitykit/realityview) and [OrthographicCameraComponent](https://developer.apple.com/documentation/realitykit/orthographiccameracomponent). This preserves parallel projection without a custom rendering pipeline. The SDK minimum is distinct from the OS versions actually tested.

| Under ios/LanternGarden | Responsibility |
| --- | --- |
| App/LanternGardenApp.swift | Launch the SwiftUI window. |
| App/GameView.swift | Own the session and scene phase, measure the viewport, set [RealityViewCameraContent](https://developer.apple.com/documentation/realitykit/realityviewcameracontent) to virtual mode, provide the twilight background and forward changes to the camera. |
| Game/GameState.swift | Track touch intent, route, player pose, marker and camera as Swift values. |
| App/GardenTouch.swift | Translate a single UIKit touch stream into game input below SwiftUI controls. |
| Game/MeadowMap.swift | Share coordinates, obstacle clearances and route graph between navigation and rendering. |
| Game/LanternStory.swift | Define story stages, target positions, placement rules and the validated v1 store. |
| App/StoryOverlay.swift and MothPortrait.swift | Present Moth’s request and reward, placement controls, watering status and save warnings. |
| Rendering/StoryModels.swift and StoryScene.swift | Build and pose Moth, glints, seed, plots, flower, water and lantern. |
| Rendering/Gardener.swift | Build the default outfit and can once, pose paired limbs and eyes. |
| Rendering/GardenWorld.swift | Build the scene once, own the orthographic camera setup and connect one scene update handler. |
| Rendering/Scenery.swift | Reuse indexed profiles and box geometry. Transform vertices and normals into a static mesh and generate the twilight palette. |
| Rendering/Meadow.swift | Assemble the island, shore and path, generate the grass texture and bake contact shadows. |
| Rendering/MeadowPlants.swift | Place the meadow trees, border groves, grass, mushrooms and wildflowers. |
| Rendering/MeadowDetails.swift | Build the pond, plots, bench, lamps, butterflies and the animated effects group. |

Xcode synchronizes the source folder. Keep documentation, test fixtures and build output outside that folder. The virtual scene needs no camera feed, world tracking, anchors, permissions or network. The Phase 0 marker and plane have been removed.

## Rendering the meadow

The browser's clear outdoor look is the reference. The island is a flat ellipse with radii 23 and 14, a tapered earth rim, a sand shelf and surrounding water. Only the meadow and its visible borders are populated. The hill slope and other locations are deferred. Keep the water layers separated in Y. The fixed view uses the same 0.1–120 clipping range as the browser.

The seed-42 generator uses wrapping UInt32 arithmetic. Generation order matters. The grass tile consumes three draws per speckle. Skips in the border and spark builders account for draws in omitted regions. Recheck placements against garden.js when replacing those skips. MeadowMap supplies the pond, plots, trees, lamps and bench. Keep tree order aligned with the planting palettes.

Scenery combines opaque pieces in one indexed mesh. Its texture atlas holds up to 100 colors in 48-pixel tiles. Each tile shades a sphere with the browser's hemisphere, warm key from (−5, 11, 5) and cool fill from (4, 8, −8). The transformed normal selects the sample. This approximates rough diffuse lighting and keeps the result independent of default environment exposure. The camera direction must stay fixed. Translation and resizing preserve shading. A rotating view, moving props or sky changes will require revisiting the baked lighting. Split future regions into separate batches for culling and keep movable objects separate.

The turf has its own mirrored texture with radial shadows. Lantern glass, soft transparent halos, three ripple rings and 24 sparks reuse resources by type. Butterflies are fixed poses. GardenWorld owns one subscription that captures the session weakly. It drives GameState, Gardener, camera translation, the tap ring, border trees and MeadowEffects. Reduce Motion freezes rings and sparks, suppresses gait, lean, blinks and tap feedback, and changes border scale immediately. Check startup cost on hardware because mesh and texture generation run on the main actor.

## Coordinates and updates

Use Y up and X/Z for the walking surface, initially one scene unit per browser unit. Preserve the offset (2.15, 11.8, 13.8) relative to focus. Vertical orthographic half-height is max(3.45, 4.38 / aspect), matching the outdoor resize rule. The background samples #293b46 from the CSS gradient. The initial focus (−0.95, 0.7, 2.2) is the browser spawn with its outdoor offset applied.

GameView holds a plain GardenWorld reference in State. No simulation properties are published. The RealityView make closure builds resources, the update closure sets the lens on viewport changes and SceneEvents.Update moves the camera without changing orientation. Interpolate toward player + (0, 0.7, −0.65) by 1 − exp(−5.5 dt). Project screen points using the current smoothed focus and the same orthographic scale, with the camera elevation accounted for when intersecting Y = 0. Cap simulation steps at 50 ms. Inactive scenes cancel movement and stop ticking. Resizing interrupts input to avoid stale touch coordinates.

GardenTouch sits above the virtual scene. The dialogue intercepts taps. GameState cancels movement on interaction and rejects touches while dialogue or watering is active. Placement consumes touches before steering. A displacement over 9 points cancels the route. Beyond 62 points the origin follows the thumb. Drag speed uses the browser’s 8-point dead zone, 5.4 maximum and exponential response at rate 16. Release clears speed immediately. Taps travel at 3.75 units/s. Invalid targets leave an existing path alone.

The meadow spans X −7.5…7 from island.js and temporarily Z −8…8 along the border groves. The island shore lies outside this rectangle. Empty plots and stones stay walkable. Drag steps of at most 0.08 try both axes together, then X, then Z. Tap routes test a straight segment first, then search eight neighbors at 0.4 spacing breadth-first and remove visible intermediate points. Closest-point intersection against circles and a normalized ellipse replaces browser sampling to avoid grazing shortcuts through the bank.

Gardener uses the default wardrobe palette and separate atlas batches for the torso and head, boots, sleeves, eyes and watering can. Paired parts share cloned mesh and material resources. The shadow stays level while the model turns and bobs. Idle only blinks for the last 0.16 s of a four-second cycle. Moving advances stride by (6 + 2.6 × speed) radians/s. Baked highlights rotate with the body. Border trees use separate batches to shrink toward 23% when in front of the player. Baked turf shadows remain fixed. Interior meadow trees stay full size as in garden.js.

## Moth’s introduction

GameState projects target centers at half their browser heights into the same viewport used for walking. The closest available center within 32 points wins. The movable lantern uses 25 points at height 0.4. At 1.1 world units or closer, face the object immediately. Otherwise navigate to its offset (−0.03, 0.68 for Moth or 0.22, 0.83 for the others), then recheck availability. Replacing the route, dragging, rotating or suspending clears the pending action. The seed also triggers on squared distance below 0.85.

The browser confirms a valid tap directly. Native placement previews the lantern under a held finger with a gold or red ring. Release confirms a valid location. Cancel keeps ownership and any previous position. Both input and decoding require walkable meadow ground, 0.65 clearance from Moth, 1.03 from either plot and 0.7 from the future visitor’s spot. The existing meadow rectangle is narrower than the full island limits. No picnic exists in Phase 3.

GardenWorld samples the simulation in one scene subscription. StoryHUD publishes changes to modal state and save notices only. StoryScene and Gardener use the same time step. Wings stay fixed relative to Moth’s rolling body as in garden.js. Twelve drops share a mesh. Watering ends at 0.86 seconds, followed by 0.59 seconds of bloom growth. Reduce Motion freezes hover and sway, skips drops and growth, and shows the tipped can for 0.38 seconds. Twelve existing sparks move to the open flower. With the unlit meadow atlas, a warm ground gradient and facing sprite approximate point lighting. The glow does not dynamically relight nearby objects.

## Save contract

Application Support/lantern-story.json is independent of browser storage. A version 1 Codable envelope contains a story with a string stage, optional plot (pond or path) and optional lantern [x, z] in world units. Missing optionals are omitted. For example a finished garden can contain `{"version":1,"story":{"stage":"lantern","plot":"pond","lantern":[-1,1.5]}}`.

| Stage | Durable meaning |
| --- | --- |
| meet, seed, plant | Request available, request accepted, or seed held respectively. No plot or lantern. |
| water | A plot is required. The bud needs water. |
| reward | A plot is required. The flower is open and Moth has the lantern. |
| lantern | Flower open and lantern owned. A missing position means placement is still available. A valid position completes the introduction. |

The first native format has no predecessor. Missing files start fresh. Decode errors, invalid combinations, inaccessible data and unsupported versions retain the file and disable writes for that session with a visible warning. Restore a compatible backup or reopen with a compatible build. Never downgrade a newer save in place. Writes are serialized on the main actor on story changes, including direct button and touch actions. Foundation atomically replaces the tiny JSON file. If writing fails, the session continues with a Retry button and retries the latest state on a subsequent change or lifecycle transition. Quitting before a successful retry can lose unsaved changes. Profile write latency before expanding the payload.

The gardener restarts at spawn. No scene objects, routes, dialogue, preview or animation clocks are persisted. A terminated pour can be repeated until the bloom transition is saved. Backgrounding pauses simulation and cancels input. A canceled or interrupted move leaves the last confirmed lantern intact.

## Extension plan, deferred until needed

- **Input and simulation.** Add accessory input, interaction distances and gates to the Swift rules as regions open. Test paths across open and closed gates. Derive growth independently from persisted dates.
- **Rendering.** Keep stable IDs for interactive objects. Add upstream framing and a separate cottage camera when those areas open.
- **Interface.** Extend the SwiftUI overlays to menus. Respect safe areas, large tap targets and reduced motion. Route modal input before movement. Reuse item and character definitions across inventory, portraits and map.
- **Persistence.** Extend the v1 envelope with explicit migrations when the schema changes. Store stable IDs, positions, counts and timestamps, excluding entities and transient UI. Validate fields, migrate older versions with defaults, retain unreadable or newer files and surface recovery errors. Serialize atomic writes and commit purchases only on successful persistence. Test decoding, migration, interrupted writes and relaunch.
- **Web saves.** Browser localStorage splits the lantern-garden namespace across quest-v1, patch-v1, collection (legacy acorns), friends-v1, cottage-v1, appearance-v1, audio and per-controller pad keys. Preserve the distinction between discoveries and consumable harvests. The native sandbox cannot directly read Safari saves. Decide on an explicit export/import format before parity sign-off. Leave web data untouched.
- **Services.** Keep local saves, achievements and ownership decisions independent of I/O so CloudKit, GameKit or StoreKit can be evaluated later. No entitlements or service adapters in Phase 1.

## Risks to test before committing to full migration

| Risk | Mitigation and evidence |
| --- | --- |
| Lighting and color | Three.js uses sRGB, rough standard materials, hemisphere light and warm/cool directionals. RealityKit exposure and reflections can wash out pastels. Compare same-size phone captures, including night visibility, before tuning materials. |
| Geometry and cost | garden.js uses seed 42, 32-bit wrapping arithmetic, deformed rings, lathed trees, generated textures and instancing. Preserve seed order and compare landmark coordinates. Check mesh winding, normals, seams, entity counts, GPU time and memory before expanding the island. |
| Water and glow | Separate pond ripples, creek surface, waterfall, mist and halos can sort incorrectly or flicker. Begin with opaque color and isolated overlays. Inspect depth, transparency and overdraw while moving and in rain. |
| Character motion | gardener.js animates separate boots, arms, eyelids and watering can. Preserve local pivots and stride phase. Compare idle, turning, running and watering in different outfits for clipping, floating feet and jitter. |
| Camera and touch | Incorrect scale or safe-area conversion changes reach and tap targets. Test matching landmarks near all four edges, rotation, interior transitions and release-to-stop on a real phone. |
| Thermal load and lifecycle | Simulator timing cannot predict sustained GPU cost. Profile a 15–30 minute phone session with Instruments. Repeat background/resume and room transitions to find duplicate updates or memory growth. |
