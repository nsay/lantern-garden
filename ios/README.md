# Run Lantern Garden on iPhone

Phase 1 opens Lantern Meadow with a pond, trees, stepping stones and two lanterns. Sparks drift and pond rings expand unless Reduce Motion is enabled. The view looks down from a fixed angle. Touches do nothing yet. There is no camera permission request or save file.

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

## Local acceptance checklist

- [ ] Record the branch, revision, Xcode version, simulator and phone OS versions.
- [ ] Build and run from Xcode on the Mac. Confirm the app name **Lantern Garden**.
- [ ] Compare a fresh, clear browser garden at the same aspect ratio. Check the lily, path, empty plots, lantern glow and shadows. Confirm there is no camera prompt.
- [ ] Rotate both ways, return to portrait, background and reopen. Look for clipping or duplicate objects.
- [ ] Stop and relaunch. Confirm the same scene.
- [ ] Repeat on the signed physical iPhone. Record any differences and console errors.
- [ ] Toggle Reduce Motion. Check for frozen sparks and rings, then restore the setting.
- [x] Owner approved Phase 1 after an iPhone 13 simulator run in Xcode.

## Optional build checks

From the repository root with full Xcode selected, run these separately.

```sh
xcodebuild -project ios/LanternGarden.xcodeproj -scheme LanternGarden \
  -destination 'generic/platform=iOS Simulator' -configuration Debug build

xcodebuild -project ios/LanternGarden.xcodeproj -scheme LanternGarden \
  -destination 'generic/platform=iOS' -configuration Release CODE_SIGNING_ALLOWED=NO build
```

The second command checks device compilation only. Use the signing steps above to run on hardware. There is no native automated test target yet. For browser regression checks and phase gates see [the migration plan](../IOS_MIGRATION.md) and [architecture](../IOS_ARCHITECTURE.md).
