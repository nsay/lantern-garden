# Native architecture

## Phase 0 implementation

One iPhone app target, one shared scheme, Swift 6, generated Info.plist and no package dependencies. Use Xcode 16 or newer. **iOS 18.0** is the first iPhone SDK availability for both SwiftUI [RealityView](https://developer.apple.com/documentation/realitykit/realityview) and [OrthographicCameraComponent](https://developer.apple.com/documentation/realitykit/orthographiccameracomponent). This preserves parallel projection without a custom rendering pipeline. The SDK minimum is distinct from the OS versions actually tested.

| Under ios/LanternGarden | Responsibility |
| --- | --- |
| App/LanternGardenApp.swift | Launch the SwiftUI window. |
| App/GameView.swift | Own session state, measure the viewport, set [RealityViewCameraContent](https://developer.apple.com/documentation/realitykit/realityviewcameracontent) to virtual mode, provide the twilight background and forward changes to the camera. |
| Game/GameState.swift | Keep the focus point as a Swift value independent of Apple UI and rendering types. |
| Rendering/TestWorld.swift | On the main actor create one root, ground, marker, directional light and camera. Reframe the existing camera on size or focus changes. |

Xcode synchronizes the source folder. Keep documentation, test fixtures and build output outside that folder. The scene uses no camera feed, world tracking, anchors, permissions or network. The test cube is a scale reference. No player, controls, save writes or timer are active.

## Coordinates and updates

Use Y up and X/Z for the walking surface, initially one scene unit per browser unit. Preserve the offset (2.15, 11.8, 13.8) relative to focus. Vertical orthographic half-height is max(3.45, 4.38 / aspect), matching the outdoor resize rule. The background samples #293b46 from the CSS gradient. The current focus sits at the cube’s center.

SwiftUI updates are change-driven. Keep scene construction in the make closure. Do not rebuild meshes or advance simulation in the update closure. When movement is approved, give a scene owner one RealityKit SceneEvents.Update subscription, cancel it on teardown and pause simulation while inactive. Cap movement delta at 0.05 seconds as in main.js. Derive growth from persisted dates independently so sleep does not stop plants.

## Extension plan, deferred until needed

- **Input and simulation.** Convert taps, drags and accessory input into common actions. Let Swift rules check distances, obstacles, unlocks and costs. Keep the current axis slide, clear-line shortcut and breadth-first route behavior. Share world definitions between paths, map and rendering. Test paths across open and closed gates.
- **Rendering.** Group procedural builders by location. Maintain stable IDs for interactive objects and cache shared meshes/materials. Move the camera toward the player with the reference exponential follow and upstream offset. Give the cottage its own framing. Keep continuous transforms local to the scene and publish only UI-relevant changes to SwiftUI.
- **Interface.** Layer SwiftUI HUD, dialogue and menus over the world. Respect safe areas, large tap targets and reduced motion. Route modal input before movement. Reuse item and character definitions across inventory, portraits and map.
- **Persistence.** Introduce a versioned Codable envelope in Application Support with the first durable quest. Store stable IDs, positions, counts and timestamps, excluding entities and transient UI. Validate fields, migrate older versions with defaults, retain unreadable or newer files and surface recovery errors. Serialize atomic writes and commit purchases only on successful persistence. Test decoding, migration, interrupted writes and relaunch.
- **Web saves.** Browser localStorage splits the lantern-garden namespace across quest-v1, patch-v1, collection (legacy acorns), friends-v1, cottage-v1, appearance-v1, audio and per-controller pad keys. Preserve the distinction between discoveries and consumable harvests. The native sandbox cannot directly read Safari saves. Decide on an explicit export/import format before parity sign-off. Leave web data untouched.
- **Services.** Keep local saves, achievements and ownership decisions independent of I/O so CloudKit, GameKit or StoreKit can be evaluated later. No entitlements or service adapters in Phase 0.

## Risks to test before committing to full migration

| Risk | Mitigation and evidence |
| --- | --- |
| Lighting and color | Three.js uses sRGB, rough standard materials, hemisphere light and warm/cool directionals. RealityKit exposure and reflections can wash out pastels. Compare same-size phone captures, including night visibility, before tuning materials. |
| Geometry and cost | garden.js uses seed 42, 32-bit wrapping arithmetic, deformed rings, lathed trees, generated textures and instancing. Preserve seed order and compare landmark coordinates. Check mesh winding, normals, seams, entity counts, GPU time and memory before expanding the island. |
| Water and glow | Separate pond ripples, creek surface, waterfall, mist and halos can sort incorrectly or flicker. Begin with opaque color and isolated overlays. Inspect depth, transparency and overdraw while moving and in rain. |
| Character motion | gardener.js animates separate boots, arms, eyelids and watering can. Preserve local pivots and stride phase. Compare idle, turning, running and watering in different outfits for clipping, floating feet and jitter. |
| Camera and touch | Incorrect scale or safe-area conversion changes reach and tap targets. Test matching landmarks near all four edges, rotation, interior transitions and release-to-stop on a real phone. |
| Thermal load and lifecycle | Simulator timing cannot predict sustained GPU cost. Profile a 15–30 minute phone session with Instruments. Repeat background/resume and room transitions to find duplicate updates or memory growth. |
