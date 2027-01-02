# Native architecture

## Phase 1 implementation

One iPhone app target, one shared scheme, Swift 6, generated Info.plist and no package dependencies. Use Xcode 16 or newer. **iOS 18.0** is the first iPhone SDK availability for both SwiftUI [RealityView](https://developer.apple.com/documentation/realitykit/realityview) and [OrthographicCameraComponent](https://developer.apple.com/documentation/realitykit/orthographiccameracomponent). This preserves parallel projection without a custom rendering pipeline. The SDK minimum is distinct from the OS versions actually tested.

| Under ios/LanternGarden | Responsibility |
| --- | --- |
| App/LanternGardenApp.swift | Launch the SwiftUI window. |
| App/GameView.swift | Own session state, measure the viewport, set [RealityViewCameraContent](https://developer.apple.com/documentation/realitykit/realityviewcameracontent) to virtual mode, provide the twilight background and forward changes to the camera. |
| Game/GameState.swift | Keep the focus point as a Swift value independent of Apple UI and rendering types. |
| Rendering/GardenWorld.swift | Build the scene once, own the orthographic camera setup and connect one scene update handler. |
| Rendering/Scenery.swift | Reuse indexed profiles and box geometry. Transform vertices and normals into a static mesh and generate the twilight palette. |
| Rendering/Meadow.swift | Assemble the island, shore and path, generate the grass texture and bake contact shadows. |
| Rendering/MeadowPlants.swift | Place the meadow trees, border groves, grass, mushrooms and wildflowers. |
| Rendering/MeadowDetails.swift | Build the pond, plots, bench, lamps, butterflies and the animated effects group. |

Xcode synchronizes the source folder. Keep documentation, test fixtures and build output outside that folder. The virtual scene needs no camera feed, world tracking, anchors, permissions or network. The Phase 0 marker and plane have been removed.

## Rendering the meadow

The browser's clear outdoor look is the reference. The island is a flat ellipse with radii 23 and 14, a tapered earth rim, a sand shelf and surrounding water. Only the meadow and its visible borders are populated. The hill slope, other locations and navigation are deferred. Keep the water layers separated in Y. The fixed view uses the same 0.1–120 clipping range as the browser.

The seed-42 generator uses wrapping UInt32 arithmetic. Generation order matters. The grass tile consumes three draws per speckle. Skips in the border and spark builders account for draws in omitted regions. Recheck placements against garden.js when replacing those skips. The two plots and the pond currently have visual coordinates only. Extract shared Swift world definitions before adding collision rules.

Scenery combines opaque pieces in one indexed mesh. Its texture atlas holds up to 100 colors in 48-pixel tiles. Each tile shades a sphere with the browser's hemisphere, warm key from (−5, 11, 5) and cool fill from (4, 8, −8). The transformed normal selects the sample. This approximates rough diffuse lighting and keeps the result independent of default environment exposure. The camera direction must stay fixed. Translation and resizing preserve shading. A rotating view, moving props or sky changes will require revisiting the baked lighting. Split future regions into separate batches for culling and keep movable objects separate.

The turf has its own mirrored texture with radial shadows. Lantern glass, soft transparent halos, three ripple rings and 24 sparks reuse resources by type. Butterflies are fixed poses. MeadowEffects retains the subscription, which captures it weakly. Only the rings and sparks change each frame. Reduce Motion freezes them. Check startup cost on hardware because mesh and texture generation run on the main actor.

## Coordinates and updates

Use Y up and X/Z for the walking surface, initially one scene unit per browser unit. Preserve the offset (2.15, 11.8, 13.8) relative to focus. Vertical orthographic half-height is max(3.45, 4.38 / aspect), matching the outdoor resize rule. The background samples #293b46 from the CSS gradient. The fixed focus (−0.95, 0.7, 2.2) is the browser spawn with its outdoor offset applied.

SwiftUI updates are change-driven. Keep scene construction in the make closure. Do not rebuild meshes or advance simulation in the update closure. When movement is approved, extend the existing RealityKit SceneEvents.Update loop and pause simulation while inactive. Cap movement delta at 0.05 seconds as in main.js. Derive growth from persisted dates independently so sleep does not stop plants.

## Extension plan, deferred until needed

- **Input and simulation.** Convert taps, drags and accessory input into common actions. Let Swift rules check distances, obstacles, unlocks and costs. Keep the current axis slide, clear-line shortcut and breadth-first route behavior. Share world definitions between paths, map and rendering. Test paths across open and closed gates.
- **Rendering.** Group procedural builders by location. Maintain stable IDs for interactive objects and cache shared meshes/materials. Move the camera toward the player with the reference exponential follow and upstream offset. Give the cottage its own framing. Keep continuous transforms local to the scene and publish only UI-relevant changes to SwiftUI.
- **Interface.** Layer SwiftUI HUD, dialogue and menus over the world. Respect safe areas, large tap targets and reduced motion. Route modal input before movement. Reuse item and character definitions across inventory, portraits and map.
- **Persistence.** Introduce a versioned Codable envelope in Application Support with the first durable quest. Store stable IDs, positions, counts and timestamps, excluding entities and transient UI. Validate fields, migrate older versions with defaults, retain unreadable or newer files and surface recovery errors. Serialize atomic writes and commit purchases only on successful persistence. Test decoding, migration, interrupted writes and relaunch.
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
