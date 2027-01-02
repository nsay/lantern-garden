# Run Lantern Garden on iPhone

Phase 3 opens Lantern Meadow at the gardener’s starting position. Drag anywhere to steer, release to stop or tap open ground to walk. Sparks drift and pond rings expand unless Reduce Motion is enabled. The camera follows at a fixed angle. Movement stays in the meadow. Tap Moth by the pond to start the introduction. Story progress saves locally in Application Support. No camera permission is needed.

## First launch on a Mac

1. Install Xcode 16 or newer with iOS support. Open Xcode once and let it install required components. For a newer phone, use an Xcode version that supports its iOS release.
2. In GitHub Desktop select the Lantern Garden repository and the existing **ios-native** branch. In Finder open the repository’s **ios** folder and double-click **LanternGarden.xcodeproj**. No terminal, Node or additional packages are needed.
3. At the top of Xcode choose the **LanternGarden** scheme and an **iPhone simulator running iOS 18 or newer**. If none appears, open Xcode Settings → Components and download an iOS simulator runtime. A generic build destination cannot launch the app.
4. Press **Command-R**. Wait for the simulator to boot and the first frame to appear. A simulator needs no signing team. If Xcode asks for one, check the selected destination.
5. In Simulator use **Device → Rotate Left** or **Rotate Right**. Compare the portrait shore and coral pines with the wider view of the bench and pond in landscape. Press **Command-.** in Xcode to stop, then run again.

## Run on your iPhone

1. Connect an unlocked iPhone running iOS 18 or later by USB. Accept the trust prompt and allow Xcode to prepare the phone.
2. In Xcode Settings → Accounts add your Apple Account. Select the blue **LanternGarden** project in the navigator, then **TARGETS → LanternGarden → Signing & Capabilities**.
3. Leave **Automatically manage signing** enabled. Choose your Personal Team or development team. Replace the placeholder bundle identifier with a unique one you control, for example `com.yourname.LanternGarden`. Keep signing changes local. Review the project diff in GitHub Desktop before committing.
4. Select the phone in the destination menu. If prompted, enable **Developer Mode** in iPhone Settings → Privacy & Security, restart and confirm. Press **Command-R**. If iOS asks you to trust a developer, follow the prompt under Settings → General → VPN & Device Management.
5. For signing errors, check the team, unique identifier, account and internet connection. For a blank scene that persists, capture the Xcode console and device/OS version. For build errors, open the Issue navigator with **Command-5** and record the first error.

## Start a fresh garden safely

In Xcode choose **Window → Devices and Simulators → Simulators → +**. Create a separate iPhone 13 simulator with a distinct name and select it as the run destination. Use one new simulator per planting choice to keep both saves. Return to your original simulator to resume its garden. Do not delete the app, erase a simulator, or clear website data to start this test.

The native v1 save lives at `Library/Application Support/lantern-story.json` inside the app container. To inspect a copy, stop the app, boot only the test simulator, and run the following from Terminal with the project's default identifier.

```sh
container="$(xcrun simctl get_app_container booted org.example.LanternGarden data)" &&
  cp -n "$container/Library/Application Support/lantern-story.json" "$HOME/Desktop/lantern-story-$(date +%s).json"
```

A fresh garden creates the file on its first completed change. An incompatible or damaged save remains untouched. The warning means the current session cannot save. For write errors, free space if needed and tap **Retry** before quitting. See [save details](../IOS_ARCHITECTURE.md#save-contract).

## Phase 3 playtest

- [ ] Tap Moth while far away. Interrupt the approach with a drag, then tap again and let the gardener approach. Close and reopen the request. Check the portrait, seed icon, text and buttons in both orientations.
- [ ] Choose **I’ll find a seed**. Walk near the sparkling seed beside the pond or tap it. Check both gold rings. Choose one plot and verify the bud stays there.
- [ ] Tap the bud. Watch the can, droplets, bloom and sparks. Try standing beside the plant for a clearer view. Return to Moth. From the path plot you may need to walk west to see Moth in portrait.
- [ ] Close the reward once, reopen and choose **Place my lantern**. Hold over water and slide to grass to compare rings. Release on an invalid spot to see the warning. Cancel and retry using **Place lantern**. Release on clear grass. Tap the lantern to move it, then cancel and verify its original location.
- [ ] Stop and relaunch after each completed action. Expect spawn position, the saved task and the same plot and confirmed lantern. Interrupting a pour before bloom leaves the bud ready for another try. Placement ends the introduction.
- [ ] Repeat with the other plot on a fresh simulator. Check that controls never steer, including during rotation, and that backgrounding during an approach cancels movement. Try Reduce Motion in Settings → Accessibility → Motion. Verify still wings, shorter watering, no flying drops and immediate bloom.
- [ ] On iPhone compare with a private browser session. Record one-thumb reach, time to completion, startup cost, frame pacing, memory and heating. Check iOS 18 if available.

## Local acceptance checklist

- [ ] Record the branch, revision, Xcode version, simulator and phone OS versions.
- [ ] Build and run from Xcode on the Mac. Confirm the app name **Lantern Garden**.
- [ ] Compare a fresh, clear browser garden at the same aspect ratio. Check the lily, path, empty plots, lantern glow and shadows. Confirm there is no camera prompt.
- [ ] At spawn compare the sprout, face, sage clothing, boots and shadow. Wait four seconds for a blink. Check alternating steps and arm swing, body bob and turning while walking.
- [ ] Drag slowly, then farther and reverse direction near an edge. Release and check the feet stop immediately while the camera settles. Drag diagonally into a lamp, tree, bench and pond edge.
- [ ] From spawn in portrait tap grass just above the far bank. Check the fading ring, detour and arrival. Tap water and beyond the border while idle. Neither should move the gardener. Interrupt a valid route with a drag.
- [ ] Walk south toward the coral trees. Check foreground border trees shrink and recover. Check for hidden feet or uneven frame pacing.
- [ ] Rotate both ways, return to portrait, background and reopen. Look for clipping or duplicate objects.
- [ ] Stop and relaunch. Confirm the same scene.
- [ ] Repeat on the signed physical iPhone. Record any differences and console errors.
- [ ] Toggle Reduce Motion. Check for frozen sparks and rings, still limbs and no blink. Steering and tap walking should still work. Restore the setting.
- [x] Owner approved Phase 1 after an iPhone 13 simulator run in Xcode.
- [x] Owner approved Phase 2 after running it in Xcode on the iPhone 13 simulator.
- [x] Owner approved Phase 3 after running it in Xcode on the iPhone 13 simulator with no issues.

## Optional build checks

From the repository root with full Xcode selected, run these separately.

```sh
xcodebuild -project ios/LanternGarden.xcodeproj -scheme LanternGarden \
  -destination 'generic/platform=iOS Simulator' -configuration Debug build

xcodebuild -project ios/LanternGarden.xcodeproj -scheme LanternGarden \
  -destination 'generic/platform=iOS' -configuration Release CODE_SIGNING_ALLOWED=NO build
```

The second command checks device compilation only. Use the signing steps above to run on hardware. Run the pure Swift checks on a Mac separately from the app target.

```sh
swiftc -swift-version 6 ios/LanternGarden/Game/*.swift ios/Tests/main.swift -o /tmp/lantern-movement
/tmp/lantern-movement
```

The checks cover movement, projected taps, both plots, watering timers, placement and cancellation, saved milestones, bad or future data and failed writes. They use temporary files outside the app container. The Xcode project contains the app only. Simulator playthroughs used a temporary external UI test target. For browser regression checks and phase gates see [the migration plan](../IOS_MIGRATION.md) and [architecture](../IOS_ARCHITECTURE.md).
